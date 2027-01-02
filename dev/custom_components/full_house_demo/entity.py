"""Shared base of the demo entities."""

from homeassistant.const import EntityCategory
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo

from .const import DEVICE_NAMES, DOMAIN, ENTITIES


def of(platform, cls, hass, domain=DOMAIN):
    """Create all entities of a platform that an integration has."""
    created = [cls(*entry[1:]) for entry in ENTITIES if entry[0] == platform and entry[5].get("domain", DOMAIN) == domain]
    hass.data.setdefault(DOMAIN, {}).update({item.key: item for item in created})
    return created


class DemoEntity:
    """Name, id and device of a demo entity."""

    _attr_should_poll = False
    platform_domain = ""

    def __init__(self, key, name, _area, device, options):
        self.key = key
        self.demo = options
        self.entity_id = f"{self.platform_domain}.{key}"
        self._attr_name = name
        self._attr_unique_id = key
        if options.get("diagnostic"):
            self._attr_entity_category = EntityCategory.DIAGNOSTIC
        if options.get("tk"):
            self._attr_translation_key = options["tk"]
        if options.get("tk") or options.get("short_name"):
            self._attr_has_entity_name = True
        if options.get("unavailable"):
            self._attr_available = False
        if device:
            domain = options.get("domain", DOMAIN)
            self._attr_device_info = DeviceInfo(
                identifiers={(domain, device)}, name=DEVICE_NAMES.get(device, name)
            )
            if options.get("service"):
                self._attr_device_info["entry_type"] = DeviceEntryType.SERVICE
            if via := options.get("via"):
                self._attr_device_info["via_device"] = (domain, via)
