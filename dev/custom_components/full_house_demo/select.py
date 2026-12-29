"""Demo settings of a device."""

from homeassistant.components.select import SelectEntity

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("select", DemoSelect, hass))


class DemoSelect(DemoEntity, SelectEntity):
    platform_domain = "select"

    def __init__(self, *args):
        super().__init__(*args)
        self._attr_options = self.demo["options"]
        self._attr_current_option = self._attr_options[0]

    async def async_select_option(self, option):
        self._attr_current_option = option
        self.async_write_ha_state()
