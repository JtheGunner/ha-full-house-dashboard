"""Demo phones, one by its position and others in the network."""

from homeassistant.components.device_tracker import SourceType
from homeassistant.components.device_tracker.entity import BaseScannerEntity, TrackerEntity

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("device_tracker", create, hass))


def create(key, name, area, device, options):
    return (DemoPhone if options.get("gps") else DemoInNetwork)(key, name, area, device, options)


class DemoPhone(DemoEntity, TrackerEntity):
    platform_domain = "device_tracker"

    @property
    def in_zones(self):
        return ["zone.home"] if self.demo.get("home") else []


class DemoInNetwork(DemoEntity, BaseScannerEntity):
    platform_domain = "device_tracker"
    _attr_source_type = SourceType.ROUTER

    @property
    def is_connected(self):
        return bool(self.demo.get("home"))
