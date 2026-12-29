"""Demo thermostats."""

from homeassistant.components.climate import ClimateEntity, ClimateEntityFeature, HVACAction, HVACMode
from homeassistant.const import UnitOfTemperature

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("climate", DemoClimate, hass))


class DemoClimate(DemoEntity, ClimateEntity):
    platform_domain = "climate"
    _attr_native_temperature_unit = UnitOfTemperature.CELSIUS
    _attr_hvac_modes = [HVACMode.HEAT, HVACMode.AUTO, HVACMode.OFF]
    _attr_supported_features = ClimateEntityFeature.TARGET_TEMPERATURE | ClimateEntityFeature.TURN_ON | ClimateEntityFeature.TURN_OFF
    _attr_target_temperature_step = 0.5
    _attr_min_temp = 5
    _attr_max_temp = 30

    def __init__(self, *args):
        super().__init__(*args)
        self._attr_native_current_temperature = self.demo["current"]
        self._attr_native_target_temperature = self.demo["target"]
        self._attr_hvac_mode = HVACMode(self.demo["mode"])

    @property
    def hvac_action(self):
        if self.hvac_mode == HVACMode.OFF:
            return HVACAction.OFF
        return HVACAction.HEATING if self.native_target_temperature > self.native_current_temperature else HVACAction.IDLE

    async def async_set_temperature(self, **kwargs):
        self._attr_native_target_temperature = kwargs["temperature"]
        self.async_write_ha_state()

    async def async_set_hvac_mode(self, hvac_mode):
        self._attr_hvac_mode = hvac_mode
        self.async_write_ha_state()
