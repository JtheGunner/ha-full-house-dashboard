"""Demo readings."""

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass

from .entity import DemoEntity, of

UNITS = {"temperature": "°C", "humidity": "%", "battery": "%", "moisture": "%", "pm25": "µg/m³", "pm10": "µg/m³", "power": "W", "energy": "kWh", "duration": "min", "ph": None, "volume_flow_rate": "m³/h"}


async def async_setup_entry(hass, _entry, add):
    add(of("sensor", DemoSensor, hass))


class DemoSensor(DemoEntity, SensorEntity):
    platform_domain = "sensor"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, *args):
        super().__init__(*args)
        value = self.demo["value"]
        self._attr_native_value = value() if callable(value) else value
        unit = self.demo.get("unit")
        if unit:
            self._attr_native_unit_of_measurement = unit
        elif callable(value) or isinstance(value, str):
            self._attr_state_class = None
        if cls := self.demo.get("class"):
            self._attr_device_class = SensorDeviceClass(cls)
            self._attr_native_unit_of_measurement = unit or UNITS.get(cls)
            if cls == "energy":
                self._attr_state_class = SensorStateClass.TOTAL_INCREASING
        if options := self.demo.get("options"):
            self._attr_device_class = SensorDeviceClass.ENUM
            self._attr_options = options
        self._attr_extra_state_attributes = self.demo.get("attributes", {})

    def set_value(self, value):
        """The device reports something new."""
        self._attr_native_value = value
        self.async_write_ha_state()

    def reset(self):
        """A part has been replaced."""
        self.set_value(100)
