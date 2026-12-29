"""Demo buttons."""

from homeassistant.components.button import ButtonEntity

from .const import DOMAIN
from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("button", DemoButton, hass))


class DemoButton(DemoEntity, ButtonEntity):
    platform_domain = "button"

    async def async_press(self):
        if part := self.demo.get("resets"):
            self.hass.data[DOMAIN][part].reset()
        if change := self.demo.get("sets"):
            sensor, value = change
            self.hass.data[DOMAIN][sensor].set_value(value)
