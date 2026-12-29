"""Demo readings."""

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass

from .entity import DemoEntity, of

UNITS = {"temperature": "°C", "humidity": "%", "battery": "%", "moisture": "%", "pm25": "µg/m³", "pm10": "µg/m³"}


async def async_setup_entry(hass, _entry, add):
    add(of("sensor", DemoSensor, hass))


class DemoSensor(DemoEntity, SensorEntity):
    platform_domain = "sensor"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, *args):
        super().__init__(*args)
        self._attr_native_value = self.demo["value"]
        if unit := self.demo.get("unit"):
            self._attr_native_unit_of_measurement = unit
        elif isinstance(self.demo["value"], str):
            self._attr_state_class = None
        if cls := self.demo.get("class"):
            self._attr_device_class = SensorDeviceClass(cls)
            self._attr_native_unit_of_measurement = UNITS[cls]

    def reset(self):
        """A part has been replaced."""
        self._attr_native_value = 100
        self.async_write_ha_state()
