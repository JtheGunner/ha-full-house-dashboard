"""Demo lock."""

from homeassistant.components.lock import LockEntity

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("lock", DemoLock, hass))


class DemoLock(DemoEntity, LockEntity):
    platform_domain = "lock"
    _attr_is_locked = True

    async def async_lock(self, **kwargs):
        self._attr_is_locked = True
        self.async_write_ha_state()

    async def async_unlock(self, **kwargs):
        self._attr_is_locked = False
        self.async_write_ha_state()
