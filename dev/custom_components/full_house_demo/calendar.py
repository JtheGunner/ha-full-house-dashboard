"""Demo calendars: two with events, one that only counts the weeks."""

from datetime import datetime, time, timedelta

from homeassistant.components.calendar import CalendarEntity, CalendarEvent
from homeassistant.util import dt as dt_util

from .entity import DemoEntity, of


async def async_setup_entry(hass, _entry, add):
    add(of("calendar", DemoCalendar, hass))


def planned(event):
    """An event of the invented home, counted from today."""
    day = dt_util.now().date() + timedelta(days=event["day"])
    details = {"summary": event["title"], "location": event.get("place"), "description": event.get("text")}
    if "from" not in event:
        return CalendarEvent(start=day, end=day + timedelta(days=event.get("days", 1)), **details)
    start = datetime.combine(day, time.fromisoformat(event["from"]), dt_util.get_default_time_zone())
    return CalendarEvent(start=start, end=start + timedelta(hours=event["hours"]), **details)


def weeks(first_day, last_day):
    """One entry per week, as calendars with week numbers have them."""
    monday = first_day - timedelta(days=first_day.weekday())
    while monday <= last_day:
        number = monday.isocalendar().week
        yield CalendarEvent(start=monday, end=monday + timedelta(days=7), summary=f"KW {number}")
        monday += timedelta(days=7)


class DemoCalendar(DemoEntity, CalendarEntity):
    platform_domain = "calendar"

    def _events(self, start, end):
        if self.demo.get("counts_weeks"):
            events = weeks(start.date(), end.date())
        else:
            events = sorted(map(planned, self.demo["events"]), key=lambda event: event.start_datetime_local)
        return [event for event in events if event.end_datetime_local > start and event.start_datetime_local < end]

    @property
    def event(self):
        now = dt_util.now()
        return next(iter(self._events(now, now + timedelta(days=28))), None)

    async def async_get_events(self, hass, start_date, end_date):
        return self._events(start_date, end_date)
