"""An invented past week for the people, which a fresh recorder does not have."""

import time

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.db_schema import States, StatesMeta
from homeassistant.helpers.recorder import session_scope
from homeassistant.helpers.start import async_at_started

from .const import PRESENCE_CHANGES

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

    async_at_started(hass, write)


def _write(hass):
    now = time.time()
    start = now - 6.9 * DAY
    with session_scope(hass=hass) as session:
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
