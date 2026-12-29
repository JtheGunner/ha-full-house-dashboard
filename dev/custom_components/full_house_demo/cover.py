"""Demo curtain and blind."""

from homeassistant.components.cover import CoverDeviceClass, CoverEntity, CoverEntityFeature as F

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("cover", DemoCover, hass))


class DemoCover(DemoEntity, CoverEntity):
    platform_domain = "cover"
    _attr_device_class = CoverDeviceClass.CURTAIN

    def __init__(self, *args):
        super().__init__(*args)
        self._attr_current_cover_position = self.demo["position"]
        self._attr_supported_features = F.OPEN | F.CLOSE | F.STOP | F.SET_POSITION
        if "tilt" in self.demo:
            self._attr_device_class = CoverDeviceClass.BLIND
            self._attr_supported_features |= F.SET_TILT_POSITION
            self._attr_current_cover_tilt_position = self.demo["tilt"]

    async def async_stop_cover(self, **kwargs):
        """It is always there already."""

    async def async_set_cover_tilt_position(self, **kwargs):
        self._attr_current_cover_tilt_position = kwargs["tilt_position"]
        self.async_write_ha_state()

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
