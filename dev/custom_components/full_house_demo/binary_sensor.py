"""Demo contacts, presence and leak sensors."""

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("binary_sensor", DemoBinarySensor, hass))


class DemoBinarySensor(DemoEntity, BinarySensorEntity):
    platform_domain = "binary_sensor"

    def __init__(self, *args):
        super().__init__(*args)
        self._attr_device_class = BinarySensorDeviceClass(self.demo["class"])
        self._attr_is_on = self.demo.get("on", False)
