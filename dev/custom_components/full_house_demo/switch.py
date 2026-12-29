"""Demo switches."""

from homeassistant.components.switch import SwitchEntity

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("switch", DemoSwitch, hass))


class DemoSwitch(DemoEntity, SwitchEntity):
    platform_domain = "switch"

    def __init__(self, *args):
        super().__init__(*args)
        self._attr_is_on = self.demo.get("on", False)

    async def async_turn_on(self, **kwargs):
        self._attr_is_on = True
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs):
        self._attr_is_on = False
        self.async_write_ha_state()
