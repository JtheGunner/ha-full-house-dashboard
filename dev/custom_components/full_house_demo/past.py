"""An invented past week for the people, their watch and the electricity, which a fresh recorder does not
have, and what the home set up on the energy page of Home Assistant."""

import time
from datetime import timedelta

from homeassistant.components.energy import async_get_manager
from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.db_schema import States, StatesMeta
from homeassistant.components.recorder.models import StatisticMeanType
from homeassistant.components.recorder.statistics import async_add_external_statistics, async_import_statistics
from homeassistant.helpers.recorder import session_scope
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from .const import at_home, COST, COUNTED, counted, ENERGY, ENERGY_SOURCES, PRESENCE_CHANGES, PRICE, WATCH_NIGHTS, WATCH_PAST

DAY = 24 * 3600


def async_invent_past(hass):
    """Write it once everything has started; without a recorder there is no past."""

    async def write(_hass):
        await _set_up_energy(hass)
        if "recorder" not in hass.config.components:
            return
        recorder = get_instance(hass)
        # The recorder has to know the entities first.
        await recorder.async_block_till_done()
        await recorder.async_add_executor_job(_write, hass)
        for entity_id in WATCH_PAST:
            _import_hours(hass, entity_id)
        _import_counters(hass, recorder)

    async_at_started(hass, write)


async def _set_up_energy(hass):
    """Only where nobody has set up anything there."""
    if "energy" not in hass.config.components:
        return
    manager = await async_get_manager(hass)
    if manager.data is None:
        await manager.async_update(_as_stored(ENERGY_SOURCES))


def _as_stored(sources):
    """As this version of Home Assistant keeps them: since 2027.2 under another name, by resource and type."""
    try:
        from homeassistant.components.energy.data import source_from_legacy
    except ImportError:
        return {"energy_sources": sources}
    return {"sources": [source_from_legacy(source) for source in sources]}


def _import_counters(hass, recorder):
    """What was counted by the hour, and what it cost; the cost comes last, and the browser tests wait for it."""
    # After a restart, the counters start anew, and so does their past.
    recorder.async_clear_statistics([*COUNTED, COST])
    for entity_id in COUNTED:
        _import_sums(hass, async_import_statistics, entity_id, "recorder", "kWh", counted(entity_id))
    costs = [(start, amount * PRICE) for start, amount in counted("sensor.grid_import")]
    _import_sums(hass, async_add_external_statistics, COST, ENERGY, hass.config.currency, costs)


def _import_sums(hass, add, statistic_id, source, unit, hours):
    # The recorder goes on from zero, so the past has to end there.
    total = -sum(amount for _start, amount in hours)
    rows = [{"start": hours[0][0] - timedelta(hours=1), "sum": total}]
    for start, amount in hours:
        total += amount
        rows.append({"start": start, "sum": total})
    metadata = {
        "mean_type": StatisticMeanType.NONE,
        "has_sum": True,
        "name": None,
        "source": source,
        "statistic_id": statistic_id,
        "unit_class": "energy" if unit == "kWh" else None,
        "unit_of_measurement": unit,
    }
    add(hass, metadata, rows)


def _points(entity_id):
    """What the watch told when, the oldest first."""
    now = dt_util.utcnow()
    points = [(at_home(days_ago, hour), value) for days_ago, hour, value in {**WATCH_PAST, **WATCH_NIGHTS}[entity_id]]
    return [(at, value) for at, value in points if at < now - timedelta(minutes=1)]


def _import_hours(hass, entity_id):
    """The statistics by the hour, which Home Assistant keeps of every sensor with a state class."""
    points, rows = _points(entity_id), []
    hour = points[0][0].replace(minute=0, second=0, microsecond=0)
    while hour + timedelta(hours=1) < dt_util.utcnow():
        value = [value for at, value in points if at < hour + timedelta(hours=1)][-1]
        rows.append({"start": hour, "mean": value, "min": value, "max": value})
        hour += timedelta(hours=1)
    unit = hass.states.get(entity_id).attributes.get("unit_of_measurement")
    async_import_statistics(
        hass,
        {
            "mean_type": StatisticMeanType.ARITHMETIC,
            "has_sum": False,
            "name": None,
            "source": "recorder",
            "statistic_id": entity_id,
            "unit_class": {"km": "distance", "kg": "mass", "min": "duration", "kcal": "energy"}.get(unit),
            "unit_of_measurement": unit,
        },
        rows,
    )


def _write(hass):
    now = time.time()
    start = now - 6.9 * DAY
    with session_scope(hass=hass) as session:
        for entity_id in [*WATCH_PAST, *WATCH_NIGHTS]:
            meta = session.query(StatesMeta).filter_by(entity_id=entity_id).first()
            if meta is None or session.query(States).filter(
                States.metadata_id == meta.metadata_id, States.last_updated_ts < now - 3600
            ).first():
                continue
            session.add_all(
                States(metadata_id=meta.metadata_id, state=str(value), last_updated_ts=at.timestamp())
                for at, value in _points(entity_id)
            )
        for entity_id, (last, changes) in PRESENCE_CHANGES.items():
            meta = session.query(StatesMeta).filter_by(entity_id=entity_id).first()
            if meta is None:
                continue
            # After a restart, the past is still there.
            before = session.query(States).filter(
                States.metadata_id == meta.metadata_id, States.last_updated_ts < now - 3600
            )
            if before.first():
                continue
            other = "home" if last == "not_home" else "not_home"
            step = (now - 3600 - start) / (changes + 1)
            session.add_all(
                States(
                    metadata_id=meta.metadata_id,
                    # The last one is the state that the entity has now.
                    state=last if (changes - index) % 2 == 0 else other,
                    last_updated_ts=start + index * step,
                )
                for index in range(changes + 1)
            )
