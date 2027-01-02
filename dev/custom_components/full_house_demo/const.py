"""The invented home. It copies the awkward parts of real ones: devices with dozens of settings,
several raw readings per presence sensor, light groups, a lamp behind a smart switch, plants, machines
behind a socket, a calendar that only counts, a list of somebody else's tickets, an area for online services, a pool that fits
no topic, projects of software, a small server, a watch of which nobody knows whose it is, and a roof that
makes more electricity than the home needs at times."""

from datetime import timedelta

from homeassistant.util import dt as dt_util

DOMAIN = "full_house_demo"
# Integrations of their own, because what belongs together in real homes comes from several.
CODE, TRACKER, SERVER, WATCH, ENERGY = OTHER_DOMAINS = [f"{DOMAIN}_{name}" for name in ("code", "tracker", "server", "watch", "energy")]
PLATFORMS = ["binary_sensor", "button", "calendar", "climate", "cover", "device_tracker", "fan", "light", "lock", "media_player", "select", "sensor", "switch", "todo", "vacuum", "weather"]

AREAS = {
    "Wohnzimmer": "mdi:sofa",
    "Küche": "mdi:silverware-fork-knife",
    "Schlafzimmer": "mdi:bed",
    "Badezimmer": "mdi:shower",
    "Eingang": "mdi:door-open",
    "Online-Dienste": "mdi:cloud",
}

# The rooms the vacuum knows; it names them like the areas.
VACUUM_ROOMS = ["Wohnzimmer", "Küche", "Schlafzimmer", "Badezimmer", "Eingang"]

# Devices with several entities. All others are named after their only entity.
DEVICE_NAMES = {
    "living_trv": "Heizung Wohnzimmer",
    "robot": "Staubsauger",
    "living_radar": "Radar Wohnzimmer",
    "plant": "Palme",
    "living_air": "Raumklima Wohnzimmer",
    "kitchen_purifier": "Luftreiniger Küche",
    "washer": "Waschmaschine",
    "dryer": "Wäschetrockner",
    "washer_plug": "Steckdose Waschmaschine",
    "dryer_plug": "Steckdose Wäschetrockner",
    "printer": "Drucker",
    "pool": "Pool",
    "recipes": "Rezepte-App",
    "weather_station": "Wetterstation",
    "garden_planner": "Gartenplaner",
    "photo_book": "Fotobuch",
    "bike_tours": "Velotouren",
    "budget": "Haushaltsbuch",
    "renovation": "Umbau Dachstock",
    "club_site": "Webseite Turnverein",
    "home_server": "Heimserver",
    "music_server": "Musikserver",
    "backup_server": "Sicherungen",
    "wiki": "Familien-Wiki",
    "archive": "Archiv",
    "media": "Medien",
    "internet": "Internet",
    "watch": "Gesundheitskonto",
    "band": "Armbanduhr",
    "grid_meter": "Stromzähler",
    "roof": "Solardach",
    "tariff": "Stromtarif",
    "grid_carbon": "Strommix",
    "dishwasher_meter": "Geschirrspüler",
    "boiler_meter": "Boiler",
    "desk_meter": "Arbeitsplatz",
    "freezer_meter": "Tiefkühler",
}

# Keys and states of real machines, as `ha_washdata` describes them.
MACHINE_STATES = ["off", "idle", "starting", "running", "paused", "user_paused", "ending", "finished", "anti_wrinkle", "delay_wait", "interrupted", "force_stopped", "unknown", "clean"]



def repository(key, commits, pulls, days, build="success"):
    """A project of a code host, with the keys that such integrations have."""
    values = [
        ("commits_this_month", "Commits", {"value": commits}),
        ("open_pull_requests", "Offene Pull Requests", {"value": pulls}),
        ("open_issues", "Offene Issues", {"value": 2}),
        ("stars", "Sterne", {"value": 7}),
        ("ci_state", "Build", {"value": build, "options": ["success", "failure", "pending"]}),
        ("days_since_last_commit", "Tage seit dem letzten Commit", {"value": days, "class": "duration", "unit": "d"}),
    ]
    return [("sensor", f"{key}_{tk}", name, None, key, {"domain": CODE, "tk": tk, "service": True, **options}) for tk, name, options in values]


def tracker_project(key, unresolved, critical, solved):
    """A project of an issue tracker."""
    values = [("issues_open", "Offen", unresolved), ("issues_critical_open", "Kritisch", critical), ("issues_resolved_7d", "In 7 Tagen gelöst", solved), ("issues_total", "Alle", 84)]
    return [("sensor", f"{key}_{tk}", name, None, key, {"domain": TRACKER, "tk": tk, "service": True, "value": value}) for tk, name, value in values]


def machine(key, cpu, memory, via=None):
    """A server, or one that runs on it; both have a button that nobody should press by accident."""
    options = {"domain": SERVER, **({"via": via} if via else {})}
    return [
        ("sensor", f"{key}_cpu", "CPU", None, key, {"tk": "cpu_used", "unit": "%", "value": cpu, **options}),
        ("sensor", f"{key}_memory", "Arbeitsspeicher", None, key, {"tk": "memory_used_perc", "unit": "%", "value": memory, **options}),
        ("sensor", f"{key}_disk", "Grösse", None, key, {"tk": "disk_total", "class": "data_size", "unit": "GB", "value": 250, **options}),
        ("button", f"{key}_reboot", "Neu starten", None, key, {"tk": "reboot", **options}),
        *([("binary_sensor", f"{key}_running", "Status", None, key, {"tk": "status", "class": "running", "on": True, **options})] if via else []),
    ]


def storage(key, used, free):
    """A disk of the server."""
    return [
        ("sensor", f"{key}_used", "Belegt", None, key, {"tk": "disk_used_perc", "unit": "%", "value": used, "via": "home_server", "domain": SERVER}),
        ("sensor", f"{key}_free", "Frei", None, key, {"tk": "disk_free", "class": "data_size", "unit": "TB", "value": free, "via": "home_server", "domain": SERVER}),
        ("sensor", f"{key}_size", "Grösse", None, key, {"tk": "disk_total", "class": "data_size", "unit": "TB", "value": 8, "via": "home_server", "domain": SERVER}),
    ]


def at_home(days_ago, hours):
    """A time of the last days where the home is, but never one that is still to come."""
    day = dt_util.start_of_local_day() - timedelta(days=days_ago)
    return min(day + timedelta(hours=hours), dt_util.utcnow())


def since_midnight():
    """Ten minutes ago, if that was today."""
    return max(dt_util.utcnow() - timedelta(minutes=10), dt_util.start_of_local_day())


def watch():
    """What an account of a watch tells. The watch itself is a part of it and only says when it was in touch."""
    values = [
        ("steps", "Schritte", 6240, "steps", None),
        ("distance", "Strecke", 4.41, "km", "distance"),
        ("floors", "Etagen", 9, "floors", None),
        ("active_calories", "Aktive Kalorien", 312, "kcal", None),
        ("resting_heart_rate", "Ruhepuls", 58, "bpm", None),
        ("weight", "Gewicht", 74.2, "kg", "weight"),
        ("sleep_asleep", "Schlafdauer", 430, "min", "duration"),
        ("sleep_awake", "Wachzeit", 21, "min", "duration"),
        ("sleep_deep", "Tiefschlaf", 80, "min", "duration"),
        ("sleep_rem", "REM-Schlaf", 100, "min", "duration"),
        ("sleep_light", "Leichter Schlaf", 250, "min", "duration"),
        ("sleep_start_time", "Eingeschlafen", lambda: at_home(1, 23.1), None, "timestamp"),
        ("sleep_end_time", "Aufgewacht", lambda: at_home(0, 6.7), None, "timestamp"),
    ]
    return [
        *[("sensor", f"watch_{tk}", name, None, "watch", {"domain": WATCH, "tk": tk, "service": True, "value": value, "unit": unit, "class": cls}) for tk, name, value, unit, cls in values],
        ("sensor", "band_last_sync", "Zuletzt abgeglichen", None, "band", {"domain": WATCH, "tk": "last_sync_time", "via": "watch", "value": since_midnight, "class": "timestamp", "diagnostic": True}),
    ]


# What the counters add in kWh on each of the last six days, and what they would add on all of today.
COUNTED = {
    "sensor.grid_import": [7.2, 9.8, 6.4, 14.3, 8.1, 5.9, 8.4],
    "sensor.grid_export": [3.1, 0.8, 4.2, 0.2, 2.6, 5.0, 2.4],
    "sensor.roof_energy": [9.4, 4.1, 11.2, 2.3, 8.8, 12.6, 9.6],
    "sensor.dishwasher_energy": [1.1, 0.0, 1.2, 1.1, 0.0, 1.2, 1.2],
    "sensor.boiler_energy": [3.1, 2.9, 3.4, 3.8, 3.3, 2.8, 2.4],
    "sensor.desk_energy": [0.6, 0.7, 0.2, 0.1, 0.8, 0.6, 0.6],
    "sensor.freezer_energy": [0.9, 0.9, 0.8, 0.9, 1.0, 0.9, 0.9],
}
PRICE = 0.28
# The supplier tells the cost only as statistics, as real ones do.
COST = f"{ENERGY}:cost"


def counted(entity_id):
    """The full hours since the first of these days as (start, kWh); how a day is divided shows nowhere."""
    hour = timedelta(hours=1)
    midnight = dt_util.start_of_local_day()
    amounts = COUNTED[entity_id]
    hours = []
    for index, amount in enumerate(amounts):
        start, end = (dt_util.as_utc(midnight - timedelta(days=len(amounts) - 1 - day)) for day in (index, index + 1))
        # A day on which the clock changes has 23 or 25 hours.
        count = (end - start) // hour
        hours += [(start + number * hour, amount / count) for number in range(count)]
    return [(start, amount) for start, amount in hours if start + hour < dt_util.utcnow()]


def reading(entity_id):
    """What the counter shows now."""
    return round(1000 + sum(amount for _start, amount in counted(entity_id)), 3)


def meter(name, power, area=None):
    """A device that measures its power and counts its energy."""
    device = f"{name}_meter"
    return [
        ("sensor", f"{name}_power", "Leistung", area, device, {"short_name": True, "class": "power", "value": power}),
        ("sensor", f"{name}_energy", "Energie", area, device, {"short_name": True, "class": "energy", "value": lambda: reading(f"sensor.{name}_energy")}),
    ]


def electricity():
    """The meter of the home, the roof, and what the supplier and the grid tell."""
    values = [
        ("grid_power", "Leistung", "grid_meter", {"class": "power", "value": 640}),
        ("grid_import", "Bezug", "grid_meter", {"class": "energy", "value": lambda: reading("sensor.grid_import")}),
        ("grid_export", "Einspeisung", "grid_meter", {"class": "energy", "value": lambda: reading("sensor.grid_export")}),
        ("roof_power", "Leistung", "roof", {"tk": "solar_power", "class": "power", "value": 1840}),
        ("roof_energy", "Ertrag", "roof", {"tk": "solar_energy", "class": "energy", "value": lambda: reading("sensor.roof_energy")}),
        ("tariff_price", "Preis", "tariff", {"tk": "electricity_price", "unit": "CHF/kWh", "value": PRICE, "service": True}),
        ("tariff_next_price", "Preis in der nächsten Stunde", "tariff", {"tk": "next_electricity_price", "unit": "CHF/kWh", "value": 0.24, "service": True}),
        ("grid_carbon", "CO₂-Intensität", "grid_carbon", {"tk": "carbon_intensity", "unit": "gCO2eq/kWh", "value": 86, "service": True}),
    ]
    return [("sensor", key, name, None, device, {"domain": ENERGY, "tk": key, **options}) for key, name, device, options in values]


# What is set up on the energy page of Home Assistant.
ENERGY_SOURCES = [
    {"type": "grid", "stat_energy_from": "sensor.grid_import", "stat_energy_to": "sensor.grid_export", "stat_cost": COST, "stat_rate": "sensor.grid_power"},
    {"type": "solar", "stat_energy_from": "sensor.roof_energy", "stat_rate": "sensor.roof_power"},
]

# (platform, key, name, area, device, options)
ENTITIES = [
    ("light", "living_ceiling", "Deckenlicht Wohnzimmer", "Wohnzimmer", "living_ceiling", {"on": True, "modes": "brightness", "brightness": 180}),
    ("light", "living_bulb_1", "Stehlampe 1 Wohnzimmer", "Wohnzimmer", "living_bulb_1", {"on": True, "modes": "color", "hue": 280}),
    ("light", "living_bulb_2", "Stehlampe 2 Wohnzimmer", "Wohnzimmer", "living_bulb_2", {"on": True, "modes": "color"}),
    ("light", "living_group", "Stehlampen Wohnzimmer", "Wohnzimmer", None, {"on": True, "modes": "color", "members": ["living_bulb_1", "living_bulb_2"]}),
    ("climate", "living_heating", "Heizung Wohnzimmer", "Wohnzimmer", "living_trv", {"current": 21.4, "target": 22, "mode": "heat"}),
    ("binary_sensor", "living_heating_window", "Heizung Wohnzimmer Fenster", "Wohnzimmer", "living_trv", {"class": "window"}),
    ("switch", "living_heating_child_lock", "Heizung Wohnzimmer Kindersicherung", "Wohnzimmer", "living_trv", {}),
    ("climate", "living_ac", "Klimaanlage Wohnzimmer", "Wohnzimmer", "living_ac", {"current": 21.4, "target": 24, "mode": "off", "air_conditioner": True}),
    ("cover", "living_curtain", "Vorhang Wohnzimmer", "Wohnzimmer", "living_curtain", {"position": 70}),
    ("media_player", "living_tv", "Fernseher Wohnzimmer", "Wohnzimmer", "living_tv", {"state": "playing", "title": "Naturdoku: Die Alpen"}),
    ("media_player", "living_speaker", "Lautsprecher Wohnzimmer", "Wohnzimmer", "living_speaker", {"state": "idle", "sources": ["Radio", "Bluetooth", "Line-in"]}),
    ("vacuum", "robot", "Staubsauger", "Wohnzimmer", "robot", {}),
    *[("switch", f"robot_setting_{n}", f"Staubsauger Einstellung {n}", "Wohnzimmer", "robot", {}) for n in range(1, 21)],
    ("sensor", "robot_battery", "Staubsauger Batterie", "Wohnzimmer", "robot", {"class": "battery", "value": 100, "diagnostic": True}),
    # Keys and awkward parts of real vacuums: settings per room under the same key, some not available.
    ("select", "robot_cleaning_mode", "Reinigungsmodus", "Wohnzimmer", "robot", {"tk": "cleaning_mode", "options": ["Saugen", "Wischen", "Saugen und Wischen"]}),
    ("select", "robot_room_1_cleaning_mode", "Raum 1 Reinigungsmodus", "Wohnzimmer", "robot", {"tk": "cleaning_mode", "options": ["Saugen", "Wischen"], "unavailable": True}),
    ("select", "robot_mop_pad_humidity", "Feuchtigkeit des Mopps", "Wohnzimmer", "robot", {"tk": "mop_pad_humidity", "options": ["Trocken", "Feucht", "Nass"], "unavailable": True}),
    ("select", "robot_cleaning_route", "Route", "Wohnzimmer", "robot", {"tk": "cleaning_route", "options": ["Schnell", "Standard", "Gründlich"]}),
    ("button", "robot_start_auto_empty", "Automatische Entleerung", "Wohnzimmer", "robot", {"tk": "start_auto_empty"}),
    ("button", "robot_self_clean", "Selbstreinigung", "Wohnzimmer", "robot", {"tk": "self_clean"}),
    ("button", "robot_manual_drying", "Manuelle Trocknung", "Wohnzimmer", "robot", {"tk": "manual_drying"}),
    ("button", "robot_reset_filter", "Filter zurücksetzen", "Wohnzimmer", "robot", {"tk": "reset_filter", "diagnostic": True, "resets": "robot_filter_left"}),
    ("button", "robot_reset_main_brush", "Hauptbürste zurücksetzen", "Wohnzimmer", "robot", {"tk": "reset_main_brush", "diagnostic": True, "resets": "robot_main_brush_left"}),
    ("button", "robot_reset_side_brush", "Seitenbürste zurücksetzen", "Wohnzimmer", "robot", {"tk": "reset_side_brush", "diagnostic": True, "resets": "robot_side_brush_left"}),
    ("sensor", "robot_filter_left", "Filter", "Wohnzimmer", "robot", {"tk": "filter_left", "unit": "%", "value": 6, "diagnostic": True}),
    ("sensor", "robot_main_brush_left", "Hauptbürste", "Wohnzimmer", "robot", {"tk": "main_brush_left", "unit": "%", "value": 51, "diagnostic": True}),
    ("sensor", "robot_side_brush_left", "Seitenbürste", "Wohnzimmer", "robot", {"tk": "side_brush_left", "unit": "%", "value": 27, "diagnostic": True}),
    # A long name, which has to fit beside its button on a phone.
    ("sensor", "robot_sensor_dirty_left", "Sensorreinigung", "Wohnzimmer", "robot", {"tk": "sensor_dirty_left", "unit": "%", "value": 100, "diagnostic": True}),
    ("button", "robot_reset_sensor", "Sensorreinigung zurücksetzen", "Wohnzimmer", "robot", {"tk": "reset_sensor", "diagnostic": True, "resets": "robot_sensor_dirty_left"}),
    ("sensor", "robot_current_room", "Aktueller Raum", "Wohnzimmer", "robot", {"tk": "current_room", "value": "Wohnzimmer"}),
    ("sensor", "robot_cleaned_area", "Gereinigte Fläche", "Wohnzimmer", "robot", {"tk": "cleaned_area", "unit": "m²", "value": 40}),
    ("sensor", "robot_cleaning_time", "Reinigungszeit", "Wohnzimmer", "robot", {"tk": "cleaning_time", "unit": "min", "value": 65}),
    ("binary_sensor", "robot_water_shortage", "Zu wenig Wasser", "Wohnzimmer", "robot", {"tk": "water_shortage", "class": "problem", "on": True, "diagnostic": True}),
    ("binary_sensor", "living_radar_module_presence", "Radar Wohnzimmer Modul", "Wohnzimmer", "living_radar", {"class": "occupancy"}),
    ("binary_sensor", "living_radar_moving_target", "Radar Wohnzimmer Bewegung", "Wohnzimmer", "living_radar", {"class": "motion"}),
    ("binary_sensor", "living_radar_presence", "Radar Wohnzimmer Anwesenheit", "Wohnzimmer", "living_radar", {"class": "occupancy", "on": True}),
    ("switch", "living_radar_bluetooth", "Radar Wohnzimmer Bluetooth", "Wohnzimmer", "living_radar", {}),
    ("binary_sensor", "balcony_door", "Balkontüre", "Wohnzimmer", "balcony_door", {"class": "door", "on": True}),
    ("sensor", "a_plant_temperature", "Palme Temperatur", "Wohnzimmer", "plant", {"class": "temperature", "value": 26.1}),
    ("sensor", "a_plant_moisture", "Palme Bodenfeuchte", "Wohnzimmer", "plant", {"class": "moisture", "value": 18}),
    ("sensor", "a_plant_battery", "Palme Batterie", "Wohnzimmer", "plant", {"class": "battery", "value": 4, "diagnostic": True}),
    ("sensor", "living_temperature", "Raumklima Wohnzimmer Temperatur", "Wohnzimmer", "living_air", {"class": "temperature", "value": 21.6}),
    ("sensor", "living_humidity", "Raumklima Wohnzimmer Feuchte", "Wohnzimmer", "living_air", {"class": "humidity", "value": 43}),
    ("light", "kitchen_ceiling", "Deckenlicht Küche", "Küche", "kitchen_ceiling", {"modes": "brightness"}),
    ("light", "kitchen_counter", "Arbeitsfläche Küche", "Küche", "kitchen_counter", {"modes": "color_temp"}),
    ("climate", "kitchen_heating", "Heizung Küche", "Küche", "kitchen_trv", {"current": 20.2, "target": 20, "mode": "heat", "idle": True}),
    ("binary_sensor", "kitchen_window", "Fenster Küche", "Küche", "kitchen_window", {"class": "window"}),
    ("cover", "kitchen_blind", "Storen Küche", "Küche", "kitchen_blind", {"position": 0, "tilt": 40}),
    ("switch", "coffee", "Kaffeemaschine Küche", "Küche", "coffee", {}),
    # With the two sockets, the third device that measures power. It cannot switch anything.
    ("sensor", "fridge_power", "Kühlschrank Leistung", "Küche", "fridge_meter", {"class": "power", "value": 38}),
    ("fan", "kitchen_purifier", "Luftreiniger Küche", "Küche", "kitchen_purifier", {}),
    # As with real purifiers, temperature, humidity and PM10 have a class but no key of their own.
    ("sensor", "kitchen_purifier_pm25", "PM2.5", "Küche", "kitchen_purifier", {"tk": "aqi", "class": "pm25", "value": 7}),
    ("sensor", "kitchen_purifier_pm10", "PM10", "Küche", "kitchen_purifier", {"short_name": True, "class": "pm10", "value": 12}),
    ("sensor", "kitchen_purifier_temperature", "Temperatur", "Küche", "kitchen_purifier", {"short_name": True, "class": "temperature", "value": 20.4}),
    ("sensor", "kitchen_purifier_humidity", "Luftfeuchtigkeit", "Küche", "kitchen_purifier", {"short_name": True, "class": "humidity", "value": 46}),
    ("sensor", "kitchen_purifier_filter", "Verbleibende Filterlebensdauer", "Küche", "kitchen_purifier", {"tk": "filter_life_remaining", "unit": "%", "value": 38, "diagnostic": True}),
    ("sensor", "kitchen_purifier_filter_used", "Filternutzung", "Küche", "kitchen_purifier", {"tk": "filter_hours_used", "unit": "h", "value": 2140, "diagnostic": True}),
    ("sensor", "kitchen_purifier_motor_speed", "Motordrehzahl", "Küche", "kitchen_purifier", {"tk": "motor_speed", "unit": "rpm", "value": 640, "diagnostic": True}),
    ("switch", "kitchen_purifier_child_lock", "Kindersicherung", "Küche", "kitchen_purifier", {"tk": "child_lock"}),
    ("switch", "kitchen_purifier_buzzer", "Signalton", "Küche", "kitchen_purifier", {"tk": "buzzer"}),
    # A paper printer prints and rests, but runs no program. Its ink has the key all printers share.
    ("sensor", "printer", "Drucker", "Schlafzimmer", "printer", {"options": ["idle", "printing", "stopped"], "value": "idle"}),
    *[("sensor", f"printer_{ink}", name, "Schlafzimmer", "printer", {"tk": "marker", "short_name": True, "unit": "%", "value": level, "attributes": {"marker_type": "ink", "marker_low_level": 10, "marker_high_level": 100}}) for ink, name, level in [("black", "Schwarz", 8), ("cyan", "Cyan", 64), ("magenta", "Magenta", 71), ("yellow", "Gelb", 55)]],
    ("light", "bedroom_ceiling", "Deckenlicht Schlafzimmer", "Schlafzimmer", "bedroom_ceiling", {"modes": "color_temp"}),
    ("climate", "bedroom_heating", "Heizung Schlafzimmer", "Schlafzimmer", "bedroom_trv", {"current": 18.7, "target": 18, "mode": "off"}),
    ("media_player", "bedroom_tv", "Fernseher Schlafzimmer", "Schlafzimmer", "bedroom_tv", {"state": "off"}),
    ("binary_sensor", "bedroom_window", "Fenster Schlafzimmer", "Schlafzimmer", "bedroom_window", {"class": "window"}),
    ("fan", "bedroom_fan", "Ventilator Schlafzimmer", "Schlafzimmer", "bedroom_fan", {}),
    ("light", "bath_ceiling", "Deckenlicht Badezimmer", "Badezimmer", "bath_ceiling", {"modes": "onoff"}),
    ("climate", "bath_heating", "Heizung Badezimmer", "Badezimmer", "bath_trv", {"current": 22.8, "target": 23, "mode": "heat"}),
    ("binary_sensor", "bath_leak", "Wassermelder Badezimmer", "Badezimmer", "bath_leak", {"class": "moisture"}),
    ("sensor", "washer_state", "Zustand", "Badezimmer", "washer", {"tk": "washer_state", "options": MACHINE_STATES, "value": "running"}),
    ("sensor", "washer_remaining", "Restzeit", "Badezimmer", "washer", {"tk": "time_remaining", "class": "duration", "value": 42}),
    ("sensor", "washer_progress", "Fortschritt", "Badezimmer", "washer", {"tk": "cycle_progress", "unit": "%", "value": 62}),
    ("sensor", "washer_program", "Programm", "Badezimmer", "washer", {"tk": "washer_program", "value": "Pflegeleicht"}),
    ("sensor", "washer_phase", "Phase", "Badezimmer", "washer", {"tk": "current_phase", "value": "Spülen"}),
    ("button", "washer_pause", "Pause", "Badezimmer", "washer", {"tk": "pause_cycle", "sets": ("washer_state", "user_paused")}),
    ("button", "washer_resume", "Fortsetzen", "Badezimmer", "washer", {"tk": "resume_cycle", "sets": ("washer_state", "running")}),
    ("switch", "washer_plug", "Steckdose Waschmaschine", "Badezimmer", "washer_plug", {"on": True}),
    ("sensor", "washer_plug_power", "Leistung", "Badezimmer", "washer_plug", {"short_name": True, "class": "power", "value": 412}),
    ("sensor", "dryer_state", "Zustand", "Badezimmer", "dryer", {"tk": "washer_state", "options": MACHINE_STATES, "value": "finished"}),
    ("sensor", "dryer_remaining", "Restzeit", "Badezimmer", "dryer", {"tk": "time_remaining", "class": "duration", "value": 0}),
    ("sensor", "dryer_progress", "Fortschritt", "Badezimmer", "dryer", {"tk": "cycle_progress", "unit": "%", "value": 100}),
    ("sensor", "dryer_program", "Programm", "Badezimmer", "dryer", {"tk": "washer_program", "value": "Baumwolle"}),
    ("switch", "dryer_plug", "Steckdose Wäschetrockner", "Badezimmer", "dryer_plug", {"on": True}),
    ("sensor", "dryer_plug_power", "Leistung", "Badezimmer", "dryer_plug", {"short_name": True, "class": "power", "value": 2}),
    ("light", "entrance_ceiling", "Licht Eingang", "Eingang", "entrance_ceiling", {"modes": "onoff"}),
    # It gets its power from the light above, which is a switch in the wall.
    ("light", "entrance_lamp", "Bogenlampe Eingang", "Eingang", "entrance_lamp", {"modes": "color", "power": "entrance_ceiling"}),
    ("binary_sensor", "front_door", "Wohnungstüre Eingang", "Eingang", "front_door", {"class": "door"}),
    ("lock", "front_lock", "Türschloss Eingang", "Eingang", "front_lock", {}),
    ("binary_sensor", "front_lock_contact", "Türschloss Eingang Kontakt", "Eingang", "front_lock", {"class": "door"}),
    ("binary_sensor", "entrance_motion", "Bewegung Eingang", "Eingang", "entrance_motion", {"class": "motion"}),
    ("media_player", "radio_service", "Internetradio", "Online-Dienste", "radio_service", {"state": "idle", "service": True}),
    ("sensor", "followers", "Follower", "Online-Dienste", "social", {"value": 128, "service": True}),
    # What it measures fits no topic, but somebody reads it in everyday life.
    ("sensor", "pool_ph", "pH-Wert", None, "pool", {"short_name": True, "class": "ph", "value": 7.2}),
    ("sensor", "pool_flow", "Durchfluss", None, "pool", {"short_name": True, "class": "volume_flow_rate", "value": 8.4}),
    # Work on software and a server at home, each of which fills a page of its own.
    *repository("recipes", 14, 2, 0),
    *repository("weather_station", 5, 0, 2, "failure"),
    *repository("garden_planner", 9, 1, 1),
    *repository("photo_book", 3, 0, 6),
    *repository("bike_tours", 0, 0, 74),
    *repository("budget", 0, 0, 120),
    *tracker_project("renovation", 12, 0, 4),
    *tracker_project("club_site", 6, 0, 0),
    *machine("home_server", 18, 62),
    *machine("music_server", 3, 40, "home_server"),
    *machine("backup_server", 2, 35, "home_server"),
    *machine("wiki", 1, 28, "home_server"),
    *storage("archive", 93, 0.6),
    *storage("media", 54, 3.7),
    # The names tell which is which; the integration for speed tests gives them no key.
    *[("sensor", f"internet_{key}", name, None, "internet", {"domain": SERVER, "short_name": True, "service": True, "class": cls, "unit": unit, "value": value}) for key, name, cls, unit, value in [("down", "Download", "data_rate", "Mbit/s", 912.4), ("up", "Upload", "data_rate", "Mbit/s", 486.1), ("ping", "Ping", "duration", "ms", 6)]],
    *watch(),
    *electricity(),
    # They only measure. The boiler waits at the moment, and the freezer stands in no room.
    *meter("dishwasher", 1150, "Küche"),
    *meter("boiler", 1, "Badezimmer"),
    *meter("desk", 86, "Schlafzimmer"),
    *meter("freezer", 64),
    ("device_tracker", "mia_phone", "Mia Handy", None, None, {"gps": True}),
    ("device_tracker", "mia_wifi", "Mia WLAN", None, None, {"home": True}),
    ("device_tracker", "ben_wifi", "Ben WLAN", None, None, {}),
    # A network knows more than people.
    ("device_tracker", "network_switch", "Netzwerk-Switch", None, None, {"home": True}),
    # The days are counted from today, so that there is always something to see.
    ("calendar", "family", "Familie", None, None, {"events": [
        {"title": "Geburtstag Mia", "day": 0},
        {"title": "Filmabend", "day": 0, "from": "20:30", "hours": 2},
        {"title": "Zahnarzt", "day": 1, "from": "09:15", "hours": 1, "place": "Praxis am Markt, Marktgasse 1", "text": "Röntgenbilder mitbringen.\nParkplätze hinter dem Haus: https://example.com/anfahrt"},
        {"title": "Besuch bei den Grosseltern", "day": 4, "from": "14:00", "hours": 4},
        # Longer than the seven days that are shown at once.
        {"title": "Ferien am See", "day": 5, "days": 5},
        {"title": "Flohmarkt", "day": -3, "from": "10:00", "hours": 3},
    ]}),
    # Its events overlap those of the family, and one of them goes over several days with times.
    ("calendar", "work", "Arbeit", None, None, {"events": [
        {"title": "Teamsitzung", "day": 1, "from": "09:00", "hours": 1.5},
        {"title": "Messe", "day": 2, "from": "08:00", "hours": 57, "place": "Halle 3"},
        {"title": "Quartalsgespräch", "day": 8, "from": "11:00", "hours": 1},
    ]}),
    ("calendar", "week_numbers", "Kalenderwochen", None, None, {"counts_weeks": True}),
    ("todo", "personal", "Persönlich", None, None, {"can_edit": True, "items": [("Pflanzen umtopfen", None), ("Velo zum Service bringen", 1), ("Geschenk für Mia einpacken", 0)]}),
    # Such a list only repeats the tickets of a service.
    ("todo", "tickets", "Tickets Hausverwaltung", None, None, {"items": [("Klingel im Treppenhaus prüfen", None), ("Kellerlicht ersetzen", None)]}),
    ("weather", "weather", "Wetter", None, None, {}),
]

# The state at the end of the invented past week, and how often it changed. The phone is jumpy.
PRESENCE_CHANGES = {
    "person.mia": ("home", 12),
    "device_tracker.mia_phone": ("not_home", 46),
    "device_tracker.mia_wifi": ("home", 12),
    "person.ben": ("not_home", 9),
    "device_tracker.ben_wifi": ("not_home", 9),
}

STEPS = [5210, 8120, 7390, 3880, 9640, 8800]
NIGHTS = [445, 402, 474, 390, 418, 455]


def days(values, *hours):
    """Each value on its day, the last of them yesterday, and a part of it before."""
    return [(len(values) - index, hour, round(value * share)) for index, value in enumerate(values) for hour, share in hours]


# What the watch told in the invented past week, as (days ago, hour, value).
WATCH_PAST = {
    "sensor.watch_steps": [*days(STEPS, (0.5, 0), (12, 0.4), (21, 1)), (0, 0.5, 0)],
    "sensor.watch_distance": [*days([3.7, 5.7, 5.2, 2.7, 6.8, 6.2], (0.5, 0), (21, 1)), (0, 0.5, 0)],
    "sensor.watch_floors": [*days([4, 12, 7, 3, 15, 11], (0.5, 0), (21, 1)), (0, 0.5, 0)],
    "sensor.watch_active_calories": [*days([260, 410, 370, 190, 480, 440], (0.5, 0), (21, 1)), (0, 0.5, 0)],
    "sensor.watch_resting_heart_rate": days([57, 56, 59, 61, 60, 59], (7, 1)),
    "sensor.watch_weight": [(8, 7, 74.9), (4, 7, 74.2)],
    "sensor.watch_sleep_asleep": days(NIGHTS, (7, 1)),
}

# When the nights ended. Times have no statistics.
WATCH_NIGHTS = {"sensor.watch_sleep_end_time": [(days_ago, 7, at_home(days_ago, 6.7).isoformat()) for days_ago in range(6, 0, -1)]}
