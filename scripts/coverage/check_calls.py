"""Makes the service calls of the popups on the entities of Home Assistant's own tests.

A pytest plugin: `pytest -p check_calls tests/components/<integration>`, with this folder in
PYTHONPATH. When a test that compares snapshots has its entities loaded, the calls recorded for
these entities go through Home Assistant's services. Each result is one line of JSON:

ok            Home Assistant took the call and the method of the entity ran with the values. An
              error that only the imitated device raised is in `device_error`.
invalid       Home Assistant or the integration refused the call, or dropped its values.
not_reached   No error, but the method of the entity did not run.

With --calls-collect it makes no calls, but writes the entities of the given domains that the tests
set up, whether they compare snapshots or not, in the form of devices.json. Measured with
COVERAGE_EVERY_POPUP=1, they give the calls for kinds of entities without snapshots; check these
with --calls-every-test.

With --calls-eager, calls are also made as soon as the entities are there. This disturbs the tests,
so it is for the calls that a run without it left open; what is settled in the output stays.

`match` says whether the entity was just as recorded ("exact") or only of the same kind, in another
state ("similar"). Calls without a line were not testable: run_call_checks.py tells why.
"""

import asyncio
import copy
import enum
import functools
import inspect
import json
import os
import traceback
from collections import defaultdict
from pathlib import Path

import pytest

# What a control reads of an entity: with the same values it offers the same calls.
KIND = (
    "supported_features device_class hvac_modes preset_modes fan_modes swing_modes "
    "swing_horizontal_modes options min max step min_temp max_temp target_temp_step "
    "available_modes source_list sound_mode_list supported_color_modes min_color_temp_kelvin "
    "max_color_temp_kelvin effect_list operation_list fan_speed_list percentage_step "
    "code_format code_arm_required available_tones target_humidity_step min_humidity "
    "max_humidity activity_list temperature_unit"
).split()
# Of these, what only a call with a number depends on; some devices change them with the mode.
LIMITS = {key for key in KIND if key.startswith(("min", "max", "target_temp_step", "step"))}
# What differs from run to run, or has no say in what a control offers.
IGNORED = {"friendly_name", "icon", "entity_picture", "attribution", "media_position_updated_at"}

# The methods that a service ends in, where they are not called async_<service>.
METHODS = {
    "button.press": ["async_press"],
    "input_button.press": ["async_press"],
    "humidifier.set_mode": ["async_set_mode"],
    "media_player.volume_mute": ["async_mute_volume"],
    "media_player.volume_set": ["async_set_volume_level"],
    "media_player.media_seek": ["async_media_seek"],
    "media_player.shuffle_set": ["async_set_shuffle"],
    "media_player.repeat_set": ["async_set_repeat"],
    "number.set_value": ["async_set_native_value"],
    "scene.turn_on": ["async_activate", "_async_activate"],
    "select.select_option": ["async_select_option"],
    "update.install": ["async_install"],
    # Home Assistant moves a valve with positions to its end instead.
    "valve.open_valve": ["async_open_valve", "async_set_valve_position"],
    "valve.close_valve": ["async_close_valve", "async_set_valve_position"],
    "vacuum.clean_area": ["async_clean_segments"],
    "water_heater.set_away_mode": ["async_turn_away_mode_on", "async_turn_away_mode_off"],
}
TIMEOUT = 3
MAX_TRIES = 3
TARGETS = {"entity_id", "device_id", "area_id", "floor_id", "label_id"}

pending = defaultdict(list)
# With --calls-collect: by domain, the entities that were found.
collected = None
integration = None
output = None
in_test = False
is_busy = False


def pytest_addoption(parser):
    group = parser.getgroup("calls")
    group.addoption("--calls", default=os.environ.get("CALLS_REPORT"), help="report of measure.sh")
    group.addoption("--calls-devices", default=os.environ.get("CALLS_DEVICES"), help="devices.json")
    group.addoption("--calls-output", default=os.environ.get("CALLS_OUTPUT"), help="JSON lines")
    group.addoption("--calls-collect", help="domains, with commas between")
    group.addoption("--calls-eager", action="store_true")
    group.addoption("--calls-every-test", action="store_true")
    group.addoption("--calls-integration", default=os.environ.get("CALLS_INTEGRATION"))


@functools.lru_cache
def read_json(path):
    return json.loads(Path(path).read_text())


def read_calls(report, devices, integration):
    """Each call once per device, with the entity as it was when the popup offered the call."""
    known = {device["id"]: device for device in read_json(devices)}
    result = []
    for device in read_json(report):
        source = known[device["id"]]
        if source["integration"] != integration:
            continue
        entities = {entity["id"]: entity for entity in source["entities"]}
        seen = set()
        for popup in device["popups"].values():
            for call in popup["calls"]:
                target = call["data"].get("entity_id")
                for entity_id in target if isinstance(target, list) else [target]:
                    data = {**call["data"], "entity_id": entity_id}
                    key = json.dumps([call["service"], data], sort_keys=True)
                    if key in seen:
                        continue
                    seen.add(key)
                    result.append(
                        {
                            "integration": integration,
                            "device": device["id"],
                            "entity": entity_id,
                            "service": call["service"],
                            "data": data,
                            "recorded": entities.get(entity_id),
                        }
                    )
    return result


def key_of(call):
    return json.dumps([call["device"], call["service"], call["data"]], sort_keys=True)


def settled_in(path):
    lines = [json.loads(line) for line in path.read_text().splitlines()] if path.exists() else []
    return {
        key_of(line) for line in lines if line["result"] == "ok" and line.get("match") == "exact"
    }


def pytest_configure(config):
    global output, collected, integration
    option = config.getoption
    integration = option("--calls-integration")
    output = Path(option("--calls-output"))
    if option("--calls-collect"):
        collected = {domain: {} for domain in option("--calls-collect").split(",")}
        return
    if not (option("--calls") and option("--calls-devices") and option("--calls-integration")):
        raise pytest.UsageError("--calls, --calls-devices and --calls-integration are needed")
    calls = read_calls(option("--calls"), option("--calls-devices"), integration)
    settled = settled_in(output)
    for call in calls:
        if key_of(call) in settled:
            continue
        pending[call["entity"]].append({**call, "tries": 0})


@pytest.hookimpl(tryfirst=True)
def pytest_collection(session):
    """Wraps the helper before the tests import it: inside, their patches are still in place."""
    import homeassistant  # noqa: F401  (has to come before its test helpers)
    from pytest_homeassistant import common

    original = common.snapshot_platform

    @functools.wraps(original)
    async def snapshot_platform(hass, *args, **kwargs):
        try:
            return await original(hass, *args, **kwargs)
        finally:
            await make_calls(hass)

    common.snapshot_platform = snapshot_platform

    # Some tests take their entities away again at the end.
    from homeassistant.config_entries import ConfigEntries

    if session.config.getoption("--calls-eager"):
        from homeassistant.core import HomeAssistant

        done = HomeAssistant.async_block_till_done

        @functools.wraps(done)
        async def async_block_till_done(hass, *args, **kwargs):
            await done(hass, *args, **kwargs)
            if hass.is_running:
                await make_calls(hass)

        HomeAssistant.async_block_till_done = async_block_till_done

    for name in ("async_unload", "async_remove"):
        setattr(ConfigEntries, name, after_calls(getattr(ConfigEntries, name)))


def pytest_collection_modifyitems(config, items):
    """Only tests with snapshots know the recorded entities; the others take time."""
    if collected is not None or config.getoption("--calls-every-test"):
        needed = {"hass"}
    else:
        needed = {"snapshot", "hass"}
    chosen = [i for i in items if needed <= set(getattr(i, "fixturenames", ()))]
    config.hook.pytest_deselected(items=[item for item in items if item not in set(chosen)])
    items[:] = chosen
    for item in items:
        if inspect.iscoroutinefunction(item.obj):
            item.obj = with_calls(item.obj)


def after_calls(method):
    @functools.wraps(method)
    async def wrapped(self, *args, **kwargs):
        if in_test:
            await make_calls(self.hass)
        return await method(self, *args, **kwargs)

    return wrapped


def with_calls(test):
    """A test that compares states by hand gets its calls at its end."""

    @functools.wraps(test)
    async def wrapped(*args, **kwargs):
        global in_test
        in_test = True
        try:
            return await test(*args, **kwargs)
        finally:
            in_test = False
            from homeassistant.core import async_get_hass_or_none

            if (hass := kwargs.get("hass") or async_get_hass_or_none()) is not None:
                await make_calls(hass)

    return wrapped


def pytest_runtest_setup(item):
    if collected is None and not any(pending.values()):
        pytest.skip("all calls are made")


def plain(value):
    """A value as the snapshots tell it; None where they only have its name."""
    if isinstance(value, enum.Flag):
        return int(value.value)
    if isinstance(value, enum.Enum):
        return plain(value.value)
    if isinstance(value, (list, tuple, set, frozenset)):
        return [plain(item) for item in value]
    if isinstance(value, dict):
        return {str(plain(key)): plain(item) for key, item in value.items()}
    return value if isinstance(value, (str, int, float, bool)) else None


def same(recorded, real):
    if isinstance(recorded, str) and recorded.startswith(("<", "datetime")):
        return True
    return recorded == plain(real)


def differences(call, state):
    """What makes an entity of the same name another one."""
    was, now = call["recorded"]["attributes"], state.attributes
    has_number = any(type(value) in (int, float) for value in call["data"].values())
    return [
        f"{key} {was[key]} / {plain(now[key])}"
        for key in KIND
        if key in was
        and key in now
        and not same(was[key], now[key])
        and (has_number or key not in LIMITS)
    ]


def match_of(call, state):
    """How close an entity is to the recorded one: exact, similar or None."""
    recorded = call["recorded"]
    if recorded is None or state is None or differences(call, state):
        return None
    was, now = recorded["attributes"], state.attributes
    if recorded["state"] != state.state:
        return "similar"
    shared = (was.keys() & now.keys()) - IGNORED
    return "exact" if all(same(was[key], now[key]) for key in shared) else "similar"


def entity_of(hass, entity_id):
    component = hass.data.get("entity_components", {}).get(entity_id.split(".")[0])
    return component.get_entity(entity_id) if component else None


def remembered(entity):
    """The own values of an entity, which an optimistic one changes with each call."""
    simple = (str, int, float, bool, type(None), list, dict, set, tuple)
    return {
        name: copy.copy(value)
        for name, value in vars(entity).items()
        if isinstance(value, simple) and not name.startswith(("_job_types", "__"))
    }


def restore(entity, values):
    for name, value in values.items():
        try:
            if vars(entity).get(name) != value:
                setattr(entity, name, copy.copy(value))
        except Exception:  # noqa: BLE001  (a value without a setter stays as it is)
            continue
    try:
        entity.async_write_ha_state()
    except Exception:  # noqa: BLE001  (the next call checks the state anyway)
        return


def watch(entity, service):
    """Notes each run of the methods that the service has to end in."""
    runs = []
    names = METHODS.get(service, [f"async_{service.split('.')[1]}"])
    watched = []
    for name in names:
        method = getattr(entity, name, None)
        if method is None:
            continue

        def noted(method=method, name=name):
            @functools.wraps(method)
            async def run_async(*args, **kwargs):
                runs.append((name, args, kwargs))
                return await method(*args, **kwargs)

            @functools.wraps(method)
            def run(*args, **kwargs):
                runs.append((name, args, kwargs))
                return method(*args, **kwargs)

            return run_async if inspect.iscoroutinefunction(method) else run

        setattr(entity, name, noted())
        watched.append(name)

    def unwatch():
        for name in watched:
            vars(entity).pop(name, None)

    return runs, unwatch


def told(error):
    return f"{type(error).__name__}: {error}"[:300]


def raised_in(error):
    """The file that raised the error, from the folder of its package on."""
    frames = traceback.extract_tb(error.__traceback__)
    return "/".join(Path(frames[-1].filename).parts[-3:]) if frames else ""


def judged(error, runs):
    """What an error says about the call: (result, reason)."""
    import probatio
    from homeassistant.exceptions import ServiceNotFound, ServiceValidationError

    # An entity of a test may pass the call on to a service that the test did not set up.
    if isinstance(error, ServiceNotFound) and runs:
        return "ok", None
    refusals = (probatio.Invalid, ServiceValidationError, ValueError, NotImplementedError)
    if isinstance(error, refusals) or not runs:
        return "invalid", told(error)
    return "ok", None


async def make(hass, entity, call):
    domain, service = call["service"].split(".")
    from homeassistant.helpers.group import expand_entity_ids

    runs, unwatch = watch(entity, call["service"])
    # Home Assistant calls the members of some groups in their place.
    members = [entity_of(hass, name) for name in expand_entity_ids(hass, [entity.entity_id])]
    watched = [watch(member, call["service"]) for member in members if member not in (None, entity)]
    line = {}
    try:
        async with asyncio.timeout(TIMEOUT):
            await hass.services.async_call(domain, service, dict(call["data"]), blocking=True)
        error = None
    except (Exception, asyncio.CancelledError, pytest.fail.Exception) as caught:  # noqa: BLE001
        error = caught
    finally:
        unwatch()
        for member_runs, unwatch_member in watched:
            unwatch_member()
            runs += member_runs
    if error is not None:
        line["result"], reason = judged(error, runs)
        line["raised_in"] = raised_in(error)
        line["reason" if reason else "device_error"] = reason or told(error)
    elif not runs and members and not any(members):
        line |= {"result": "not_testable", "reason": "a group of states without entities"}
    elif not runs:
        line |= {"result": "not_reached", "reason": "the method of the entity did not run"}
    else:
        line["result"] = "ok"
    values = call["data"].keys() - TARGETS
    if runs:
        name, args, kwargs = runs[-1]
        line["method"] = name
        line["arguments"] = repr(args)[1:-1] + repr(kwargs)
        is_told_by_name = name.startswith("async_turn_away_mode")
        is_empty = not args and not kwargs.keys() - TARGETS
        if values and is_empty and not is_told_by_name and line["result"] == "ok":
            line |= {"result": "invalid", "reason": "Home Assistant dropped the values"}
    return line


async def make_calls(hass):
    """All open calls for the entities of this moment; a call may unload an entry and end here."""
    global is_busy
    if is_busy:
        return
    is_busy = True
    try:
        if collected is None:
            await make_open_calls(hass)
        else:
            collect(hass)
    finally:
        is_busy = False


def collect(hass):
    """Notes each entity once per state and set of features."""
    from homeassistant.helpers import entity_registry

    registry = entity_registry.async_get(hass)
    for domain, found in collected.items():
        component = hass.data.get("entity_components", {}).get(domain)
        for entity in list(component.entities) if component else []:
            state = hass.states.get(entity.entity_id)
            entry = registry.async_get(entity.entity_id)
            if state is None or state.state == "unavailable":
                continue
            attributes = {name: plain(value) for name, value in state.attributes.items()}
            attributes.setdefault("supported_features", 0)
            key = (state.entity_id, state.state, attributes["supported_features"])
            found.setdefault(
                json.dumps(key),
                {
                    "id": state.entity_id,
                    "platform": entity.platform.platform_name,
                    **({"key": entry.translation_key} if entry and entry.translation_key else {}),
                    "state": state.state,
                    "attributes": attributes,
                },
            )


def write_collected():
    devices = [
        {
            "id": f"{integration}/collected/{number}",
            "integration": integration,
            "name": entity["id"].split(".")[1].replace("_", " "),
            "isService": False,
            "entities": [entity],
        }
        for number, entity in enumerate(e for found in collected.values() for e in found.values())
    ]
    output.write_text(json.dumps(devices))


async def make_open_calls(hass):
    for entity_id in [entity_id for entity_id, calls in pending.items() if calls]:
        entity = entity_of(hass, entity_id)
        if entity is None or hass.states.get(entity_id) is None:
            continue
        values = remembered(entity)
        # Those not made yet first, and a refused one first of all in the next test: then no
        # other call can be the reason.
        order = sorted(pending[entity_id], key=lambda c: (not c.get("refused"), c["tries"]))
        for call in order:
            match = match_of(call, hass.states.get(entity_id))
            if match is None:
                if call["recorded"] and (state := hass.states.get(entity_id)):
                    call["other"] = ", ".join(differences(call, state))
                continue
            if match == "similar" and call["tries"]:
                continue
            if not entity.available and call["recorded"]["state"] != "unavailable":
                call["other"] = "unavailable at this moment"
                continue
            if not entity.available:
                line = {"result": "not_reached", "reason": "the entity is unavailable"}
            else:
                line = await make(hass, entity, call)
                restore(entity, values)
            call["tries"] += 1
            call["refused"] = line["result"] != "ok"
            write(call, {**line, "match": match})
            is_final = match == "exact" and line["result"] == "ok"
            if is_final or call["tries"] >= MAX_TRIES:
                pending[entity_id].remove(call)


def write(call, line):
    own = {key: call[key] for key in ("integration", "device", "entity", "service", "data")}
    test = os.environ.get("PYTEST_CURRENT_TEST", "").rsplit(" ", 1)[0]
    with output.open("a") as file:
        file.write(json.dumps({**own, **line, "test": test}, default=repr) + "\n")


def pytest_sessionfinish(session):
    """Why the rest was not testable, as far as this run can tell."""
    if collected is not None:
        write_collected()
        return
    for calls in pending.values():
        for call in calls:
            if not call["tries"]:
                other = (
                    f"another entity of this name: {call['other']}" if call.get("other") else None
                )
                reason = other or "no such entity in the tests"
                write(call, {"result": "not_testable", "reason": reason})
