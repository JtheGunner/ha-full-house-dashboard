"""Set up by the invented home."""

from homeassistant.config_entries import ConfigFlow

from .const import DOMAIN


class DemoIssueTrackerFlow(ConfigFlow, domain=DOMAIN):
    """Create the single entry."""

    async def async_step_import(self, _data):
        """Import from the invented home."""
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        return self.async_create_entry(title="Demo Issue Tracker", data={})
