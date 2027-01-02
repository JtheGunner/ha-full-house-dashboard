"""An invented past week for the people and their watch, which a fresh recorder does not have."""

import time
from datetime import timedelta

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.db_schema import States, StatesMeta
from homeassistant.components.recorder.models import StatisticMeanType
from homeassistant.components.recorder.statistics import async_import_statistics
from homeassistant.helpers.recorder import session_scope
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from .const import at_home, PRESENCE_CHANGES, WATCH_NIGHTS, WATCH_PAST

DAY = 24 * 3600


def async_invent_past(hass):
    """Write it once everything has started; without a recorder there is no past."""

    async def write(_hass):
        if "recorder" not in hass.config.components:
            return
        recorder = get_instance(hass)
        # The recorder has to know the entities first.
        await recorder.async_block_till_done()
        await recorder.async_add_executor_job(_write, hass)
        for entity_id in WATCH_PAST:
            _import_hours(hass, entity_id)

    async_at_started(hass, write)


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
