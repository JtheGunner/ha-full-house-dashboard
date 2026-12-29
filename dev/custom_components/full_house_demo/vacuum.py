"""Demo vacuum."""

from homeassistant.components.vacuum import StateVacuumEntity, VacuumActivity, VacuumEntityFeature as F

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("vacuum", DemoVacuum, hass))


class DemoVacuum(DemoEntity, StateVacuumEntity):
    platform_domain = "vacuum"
    _attr_supported_features = F.START | F.PAUSE | F.STOP | F.RETURN_HOME | F.STATE | F.LOCATE
    _attr_activity = VacuumActivity.DOCKED

    def _set(self, activity):
        self._attr_activity = activity
        self.async_write_ha_state()

    async def async_start(self):
        self._set(VacuumActivity.CLEANING)

    async def async_pause(self):
        self._set(VacuumActivity.PAUSED)

    async def async_stop(self, **kwargs):
        self._set(VacuumActivity.IDLE)

    async def async_return_to_base(self, **kwargs):
        self._set(VacuumActivity.DOCKED)

    async def async_locate(self, **kwargs):
        """Nothing to find."""
