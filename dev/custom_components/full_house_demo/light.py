"""Demo lights."""

from homeassistant.components.light import ColorMode, LightEntity
from homeassistant.core import callback
from homeassistant.helpers.event import async_call_later

from .const import DOMAIN
from .entity import DemoEntity, of

MODES = {
    "onoff": {ColorMode.ONOFF},
    "brightness": {ColorMode.BRIGHTNESS},
    "color_temp": {ColorMode.COLOR_TEMP},
    "color": {ColorMode.COLOR_TEMP, ColorMode.HS},
}

# How long a lamp needs to be back in the network once it has power.
START_SECONDS = 3


async def async_setup_entry(hass, _entry, add):
    add(of("light", DemoLight, hass))


class DemoLight(DemoEntity, LightEntity):
    platform_domain = "light"
    _attr_min_color_temp_kelvin = 2200
    _attr_max_color_temp_kelvin = 6500

    def __init__(self, *args):
        super().__init__(*args)
        modes = MODES[self.demo["modes"]]
        self._attr_supported_color_modes = modes
        self._attr_is_on = self.demo.get("on", False)
        self._attr_brightness = self.demo.get("brightness", 140)
        self._attr_color_temp_kelvin = 2900
        self._attr_hs_color = (self.demo.get("hue", 40), 80)
        self._attr_color_mode = (
            ColorMode.HS if "hue" in self.demo else next(m for m in (ColorMode.COLOR_TEMP, ColorMode.BRIGHTNESS, ColorMode.ONOFF) if m in modes)
        )
        if members := self.demo.get("members"):
            self._attr_extra_state_attributes = {"entity_id": [f"light.{m}" for m in members]}

        self._cancel_start = None
        if "power" in self.demo:
            self._attr_available = False

    @callback
    def set_power(self, has_power):
        """A lamp without power is gone at once; with power it needs a moment and is on then."""
        if self._cancel_start:
            self._cancel_start()
            self._cancel_start = None
        if has_power and not self._attr_available:
            self._cancel_start = async_call_later(self.hass, START_SECONDS, self._start)
        elif not has_power:
            self._attr_available = False
            self.async_write_ha_state()

    @callback
    def _start(self, _now):
        self._cancel_start = None
        self._attr_available = True
        self._attr_is_on = True
        self.async_write_ha_state()

    def _switch_power(self):
        """What a switch in the wall does to its lamps."""
        for lamp in self.hass.data[DOMAIN].values():
            if lamp.demo.get("power") == self.key:
                lamp.set_power(self._attr_is_on)

    async def async_turn_on(self, **kwargs):
        self._attr_is_on = True
        self._attr_brightness = kwargs.get("brightness", self._attr_brightness)
        if "color_temp_kelvin" in kwargs:
            self._attr_color_temp_kelvin = kwargs["color_temp_kelvin"]
            self._attr_color_mode = ColorMode.COLOR_TEMP
        if "hs_color" in kwargs:
            self._attr_hs_color = kwargs["hs_color"]
            self._attr_color_mode = ColorMode.HS
        self.async_write_ha_state()
        self._switch_power()
        for member in self.demo.get("members", []):
            await self.hass.data[DOMAIN][member].async_turn_on(**kwargs)

    async def async_turn_off(self, **kwargs):
        self._attr_is_on = False
        self.async_write_ha_state()
        self._switch_power()
        for member in self.demo.get("members", []):
            await self.hass.data[DOMAIN][member].async_turn_off()
