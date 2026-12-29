"""Set up the invented home from configuration.yaml."""

from homeassistant.config_entries import ConfigFlow

from .const import DOMAIN


class DemoFlow(ConfigFlow, domain=DOMAIN):
    """Create the single entry."""

    async def async_step_import(self, _data):
        """Import from YAML."""
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        return self.async_create_entry(title="Full House Demo", data={})
