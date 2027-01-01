"""An invented home to develop and photograph the dashboard with."""

from homeassistant.config_entries import SOURCE_IMPORT
from homeassistant.helpers import area_registry as ar, config_validation as cv, device_registry as dr, entity_registry as er

from .const import AREAS, DOMAIN, ENTITIES, OTHER_DOMAINS, PLATFORMS, VACUUM_ROOMS
from .past import async_invent_past

CONFIG_SCHEMA = cv.empty_config_schema(DOMAIN)


async def async_setup(hass, _config):
    """Create the areas and the entries."""
    registry = ar.async_get(hass)
    for name, icon in AREAS.items():
        if not registry.async_get_area_by_name(name):
            registry.async_create(name, icon=icon)
    hass.async_create_task(async_import(hass))
    return True


async def async_import(hass):
    """Create the entry of each integration, the home itself last."""
    for domain in [*OTHER_DOMAINS, DOMAIN]:
        await hass.config_entries.flow.async_init(domain, context={"source": SOURCE_IMPORT}, data={})


async def async_setup_entry(hass, entry):
    """Set up the entities, then put them into their rooms."""
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    areas, devices, entities = ar.async_get(hass), dr.async_get(hass), er.async_get(hass)
    for platform, key, _name, area_name, device_key, _options in ENTITIES:
        if not area_name:
            continue
        area = areas.async_get_area_by_name(area_name)
        if device_key:
            device = devices.async_get_device_by_identifier((DOMAIN, device_key), entry.entry_id)
            devices.async_update_device(device.id, area_id=area.id)
        else:
            entities.async_update_entity(f"{platform}.{key}", area_id=area.id)
    mapping = {areas.async_get_area_by_name(name).id: [name] for name in VACUUM_ROOMS}
    entities.async_update_entity_options("vacuum.robot", "vacuum", {"area_mapping": mapping})
    async_invent_past(hass)
    return True


async def async_unload_entry(hass, entry):
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
