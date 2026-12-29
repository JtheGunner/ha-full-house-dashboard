"""Demo weather."""

from homeassistant.components.weather import WeatherEntity, WeatherEntityFeature
from homeassistant.const import UnitOfTemperature
from homeassistant.util import dt as dt_util
from datetime import timedelta

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("weather", DemoWeather, hass))


class DemoWeather(DemoEntity, WeatherEntity):
    platform_domain = "weather"
    _attr_condition = "partlycloudy"
    _attr_native_temperature = 6.9
    _attr_native_temperature_unit = UnitOfTemperature.CELSIUS
    _attr_humidity = 81
    _attr_supported_features = WeatherEntityFeature.FORECAST_DAILY

    async def async_forecast_daily(self):
        start = dt_util.now().replace(hour=12, minute=0, second=0, microsecond=0)
        days = [("rainy", 8, 3), ("cloudy", 6, 2), ("sunny", 9, 0), ("snowy", 2, -3), ("partlycloudy", 5, 1)]
        return [
            {"datetime": (start + timedelta(days=n)).isoformat(), "condition": c, "native_temperature": hi, "native_templow": lo}
            for n, (c, hi, lo) in enumerate(days)
        ]
