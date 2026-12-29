"""Demo media players."""

from homeassistant.components.media_player import MediaPlayerDeviceClass, MediaPlayerEntity, MediaPlayerEntityFeature as F, MediaPlayerState

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("media_player", DemoPlayer, hass))


class DemoPlayer(DemoEntity, MediaPlayerEntity):
    platform_domain = "media_player"
    _attr_supported_features = F.PLAY | F.PAUSE | F.VOLUME_SET | F.VOLUME_MUTE | F.NEXT_TRACK | F.PREVIOUS_TRACK | F.TURN_ON | F.TURN_OFF

    def __init__(self, *args):
        super().__init__(*args)
        self._attr_state = MediaPlayerState(self.demo["state"])
        self._attr_media_title = self.demo.get("title")
        self._attr_volume_level = 0.35
        self._attr_is_volume_muted = False
        self._attr_device_class = MediaPlayerDeviceClass.TV if "tv" in self.key else MediaPlayerDeviceClass.SPEAKER

        if sources := self.demo.get("sources"):
            self._attr_supported_features = self._attr_supported_features | F.SELECT_SOURCE
            self._attr_source_list = sources
            self._attr_source = sources[0]

    async def async_select_source(self, source):
        self._attr_source = source
        self.async_write_ha_state()

    async def async_mute_volume(self, mute):
        self._attr_is_volume_muted = mute
        self.async_write_ha_state()

    def _set(self, state):
        self._attr_state = state
        self.async_write_ha_state()

    async def async_media_play(self):
        self._set(MediaPlayerState.PLAYING)

    async def async_media_pause(self):
        self._set(MediaPlayerState.PAUSED)

    async def async_turn_on(self):
        self._set(MediaPlayerState.IDLE)

    async def async_turn_off(self):
        self._set(MediaPlayerState.OFF)

    async def async_set_volume_level(self, volume):
        self._attr_volume_level = volume
        self.async_write_ha_state()
