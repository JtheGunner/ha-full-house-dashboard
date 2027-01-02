"""Its entities of the kind `sensor`."""

from ..full_house_demo.sensor import DemoSensor
from ..full_house_demo.entity import of
from .const import DOMAIN


async def async_setup_entry(hass, _entry, add):
    add(of("sensor", DemoSensor, hass, DOMAIN))
