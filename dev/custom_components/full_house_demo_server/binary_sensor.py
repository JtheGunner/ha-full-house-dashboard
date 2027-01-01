"""Its entities of the kind `binary_sensor`."""

from ..full_house_demo.binary_sensor import DemoBinarySensor
from ..full_house_demo.entity import of
from .const import DOMAIN


async def async_setup_entry(hass, _entry, add):
    add(of("binary_sensor", DemoBinarySensor, hass, DOMAIN))
