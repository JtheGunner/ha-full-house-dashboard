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
        if self.demo.get("air_conditioner"):
            self._attr_hvac_modes = [HVACMode.OFF, HVACMode.COOL, HVACMode.HEAT, HVACMode.HEAT_COOL, HVACMode.DRY, HVACMode.FAN_ONLY]
            self._attr_supported_features = self._attr_supported_features | ClimateEntityFeature.FAN_MODE | ClimateEntityFeature.PRESET_MODE
            self._attr_fan_modes = ["auto", "low", "medium", "high"]
            self._attr_fan_mode = "auto"
            self._attr_preset_modes = ["none", "eco", "boost"]
            self._attr_preset_mode = "none"
            self._attr_native_target_temperature_low = 20
            self._attr_native_target_temperature_high = 25

    @property
    def supported_features(self):
        """Only the heat and cool mode has a range, as with real air conditioners."""
        features = self._attr_supported_features
        if self.hvac_mode == HVACMode.HEAT_COOL:
            features = features & ~ClimateEntityFeature.TARGET_TEMPERATURE | ClimateEntityFeature.TARGET_TEMPERATURE_RANGE
        return features

    async def async_set_fan_mode(self, fan_mode):
        self._attr_fan_mode = fan_mode
        self.async_write_ha_state()

    async def async_set_preset_mode(self, preset_mode):
        self._attr_preset_mode = preset_mode
        self.async_write_ha_state()

    @property
    def hvac_action(self):
        if self.hvac_mode == HVACMode.OFF:
            return HVACAction.OFF
        return HVACAction.HEATING if self.native_target_temperature > self.native_current_temperature else HVACAction.IDLE

    async def async_set_temperature(self, **kwargs):
        if "target_temp_low" in kwargs:
            self._attr_native_target_temperature_low = kwargs["target_temp_low"]
            self._attr_native_target_temperature_high = kwargs["target_temp_high"]
        else:
            self._attr_native_target_temperature = kwargs["temperature"]
        self.async_write_ha_state()

    async def async_set_hvac_mode(self, hvac_mode):
        self._attr_hvac_mode = hvac_mode
        self.async_write_ha_state()
