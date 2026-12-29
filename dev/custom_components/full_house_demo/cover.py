"""Demo curtain."""

from homeassistant.components.cover import CoverDeviceClass, CoverEntity

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("cover", DemoCover, hass))


class DemoCover(DemoEntity, CoverEntity):
    platform_domain = "cover"
    _attr_device_class = CoverDeviceClass.CURTAIN

    def __init__(self, *args):
        super().__init__(*args)
        self._attr_current_cover_position = self.demo["position"]

    @property
    def is_closed(self):
        return self.current_cover_position == 0

    async def async_open_cover(self, **kwargs):
        await self.async_set_cover_position(position=100)

    async def async_close_cover(self, **kwargs):
        await self.async_set_cover_position(position=0)

    async def async_set_cover_position(self, **kwargs):
        self._attr_current_cover_position = kwargs["position"]
        self.async_write_ha_state()
