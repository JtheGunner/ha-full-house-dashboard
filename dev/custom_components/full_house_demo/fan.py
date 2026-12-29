"""Demo fan."""

from homeassistant.components.fan import FanEntity, FanEntityFeature as F

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("fan", DemoFan, hass))


class DemoFan(DemoEntity, FanEntity):
    platform_domain = "fan"
    _attr_supported_features = F.SET_SPEED | F.TURN_ON | F.TURN_OFF
    _attr_percentage = 0

    async def async_set_percentage(self, percentage):
        self._attr_percentage = percentage
        self.async_write_ha_state()

    async def async_turn_on(self, percentage=None, preset_mode=None, **kwargs):
        await self.async_set_percentage(percentage or 50)

    async def async_turn_off(self, **kwargs):
        await self.async_set_percentage(0)
