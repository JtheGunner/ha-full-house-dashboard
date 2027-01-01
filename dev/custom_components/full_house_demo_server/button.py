"""Its entities of the kind `button`."""

from ..full_house_demo.button import DemoButton
from ..full_house_demo.entity import of
from .const import DOMAIN


async def async_setup_entry(hass, _entry, add):
    add(of("button", DemoButton, hass, DOMAIN))
