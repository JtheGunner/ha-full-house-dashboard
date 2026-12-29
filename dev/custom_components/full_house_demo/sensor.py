"""Demo readings."""

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass

from .entity import DemoEntity, of

UNITS = {"temperature": "°C", "humidity": "%", "battery": "%", "moisture": "%"}


async def async_setup_entry(hass, _entry, add):
    add(of("sensor", DemoSensor, hass))


class DemoSensor(DemoEntity, SensorEntity):
    platform_domain = "sensor"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, *args):
        super().__init__(*args)
        self._attr_native_value = self.demo["value"]
        if cls := self.demo.get("class"):
            self._attr_device_class = SensorDeviceClass(cls)
            self._attr_native_unit_of_measurement = UNITS[cls]
