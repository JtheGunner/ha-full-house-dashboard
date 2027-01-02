/**
 * A text with one form for each kind of count that a language tells apart; which these are says
 * `Intl.PluralRules`. In some languages "one" also stands for 21, so a form always has the number
 * where English has it, and where English has none it must fit both.
 */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

export const en = {
  home: "Home",
  rooms: "Rooms",
  good_morning: "Good morning",
  good_afternoon: "Hello",
  good_evening: "Good evening",
  good_night: "Good night",
  lights: "Lights",
  climate: "Climate",
  covers: "Covers",
  media: "Media",
  devices: "Devices",
  sensors: "Sensors",
  // The heading above meters and air sensors of a room.
  readings: "Measured values",
  no_robots: "No robots at the moment",
  no_devices_left: "No machine or robot is left here",
  devices_missing: "Choose devices",
  room_missing: "Choose a room",
  room_unknown: "This room no longer exists",
  room_empty: "This room is hidden or has no devices to show",
  all_good: "All good",
  switch_to_dark: "Switch to dark mode",
  switch_to_light: "Switch to light mode",
  // `count_…` is a short text in the header or on a tile, `title_…` the title of the list behind it.
  count_batteries_low: { one: "{count} battery low", other: "{count} batteries low" },
  title_batteries_low: { one: "Battery low", other: "Batteries low" },
  // Detectors that warn (smoke, gas, water) and sensors that report a problem.
  count_problems: { one: "{count} problem", other: "{count} problems" },
  title_problems: { one: "Problem", other: "Problems" },
  lights_on: { one: "{count} light on", other: "{count} lights on" },
  // Behind the state of a group of lights, parted by a dot: how many lights it stands for.
  count_lights: { one: "{count} light", other: "{count} lights" },
  title_lights_on: { one: "Light on", other: "Lights on" },
  // Windows, doors, locks and gates that are open: a state, not the button `open`.
  count_open: { one: "{count} open", other: "{count} open" },
  title_open: "Open",
  // Dangers, faults, upkeep, plants and low batteries, together on one card.
  count_hints: { one: "{count} hint", other: "{count} hints" },
  // Read aloud for the chip with the hints; {danger} is a device, what it reports and where.
  count_hints_danger: {
    one: "Danger: {danger}. {count} hint",
    other: "Danger: {danger}. {count} hints",
  },
  no_hints: "No hints at the moment",
  // What could be useful, on a line of the home view that leads to "What was found".
  count_suggestions: { one: "{count} suggestion", other: "{count} suggestions" },
  // The name of a part that wears out, such as "Filter".
  part_due: "{part} due",
  show_less: "Show less",
  active_now: "Active now",
  nothing_active: "Nothing is active right now",
  // A button; `all_off` below is a state.
  all_lights_off: "All lights off",
  devices_on: { one: "{count} device on", other: "{count} devices on" },
  all_off: "All off",
  heating_on: "Heating",
  climate_on: "Climate on",
  media_on: "Media on",
  brightness: "Brightness",
  color_temperature: "Colour temperature",
  color: "Colour",
  color_orange: "Orange",
  color_red: "Red",
  color_purple: "Purple",
  color_blue: "Blue",
  color_turquoise: "Turquoise",
  color_green: "Green",
  history: "History",
  controls: "Controls",
  single_lights: "Single lights",
  also_on_device: "More from this device",
  close: "Close",
  back: "Back",
  more: "Home Assistant details",
  presence_on: "Occupied",
  presence_off: "Empty",
  unavailable: "Not available",
  // The state of a light whose lamp gets its power from a switch: the switch is on, the lamp does not answer.
  lamp_not_reachable: "On · lamp not reachable",
  increase: "Warmer",
  decrease: "Cooler",
  card_failed: "This card could not be shown",
  now: "Now",
  now_degrees: "Now {value}",
  target_temperature: "Target temperature",
  heat_to: "Heat to",
  cool_to: "Cool to",
  fan_speed: "Fan speed",
  preset: "Preset",
  swing: "Air direction",
  position: "Position",
  tilt: "Tilt",
  open: "Open",
  close_cover: "Close",
  stop: "Stop",
  play: "Play",
  pause: "Pause",
  start: "Start",
  previous: "Previous",
  next: "Next",
  volume: "Volume",
  mute: "Mute",
  muted: "Muted",
  louder: "Louder",
  quieter: "Quieter",
  source: "Source",
  return_home: "Return to dock",
  locate: "Locate",
  rooms_to_clean: "Clean single rooms",
  clean_rooms: "Clean selected rooms",
  rooms_not_assigned:
    "To clean single rooms, assign the rooms of the vacuum to your areas in its settings in Home Assistant.",
  empty_dustbin: "Empty dustbin",
  wash_mop: "Wash mop",
  dry_mop: "Dry mop",
  clean_station: "Clean station",
  upkeep: "Upkeep",
  part_replaced: "Reset",
  part_replaced_confirm: "Tap again",
  suction: "Suction power",
  battery: "Battery",
  lock: "Lock",
  unlock: "Unlock",
  unlock_confirm: "Tap again to unlock",
  lock_needs_code: "This lock needs a code. Open the Home Assistant details to use it.",
  turn_on: "Switch on",
  turn_off: "Switch off",
  turn_off_confirm: "Tap again to switch off",
  target_humidity: "Target humidity",
  // The caption of a list with the modes of a humidifier or water heater, such as Eco.
  mode: "Mode",
  // Of a water heater: it heats less while nobody is at home.
  away_mode: "Away mode",
  // The sound a siren makes, chosen from a list.
  tone: "Tone",
  // The second tap opens a valve.
  open_confirm: "Tap again to open",
  // The second tap sets off a siren.
  turn_on_confirm: "Tap again to switch on",
  // Switches an alarm system off. The second text is on the same button after the first tap.
  disarm: "Disarm",
  disarm_confirm: "Tap again to disarm",
  // Below a list of options, after one that asks first was chosen; {option} is that one.
  option_confirm: "Tap to confirm: {option}",
  // The code of an alarm system, above the field where it is typed.
  code: "Code",
  delete_digit: "Delete last digit",
  // A button that presses a button of a device.
  press: "Press",
  // Activates a scene.
  activate: "Activate",
  // Buttons beside a number of any kind; they raise and lower it.
  higher: "Higher",
  lower: "Lower",
  // What a universal remote control is set to, such as watching television.
  remote_activity: "Activity",
  // In place of what a remote control or a doorbell reported last: it has reported nothing so far.
  no_event_yet: "Nothing yet",
  // In place of how long ago somebody pressed a button or called a scene, such as "5 minutes ago".
  not_used_yet: "Not used yet",
  // Captions beside the version of the software of a device.
  installed_version: "Installed version",
  latest_version: "Latest version",
  edit_popup: "Customise popup",
  applies_to: "Applies to",
  only_this_device: "This device only",
  all_of_kind: "All devices of this kind",
  others_keep_own: "Devices that keep their own content",
  add_text: "Text",
  add_entities: "Entities",
  add_cards: "Card",
  add_another_card: "Another card",
  text: "Text",
  entities: "Entities",
  cards: "Card",
  entities_by_line: "Entities, one per line",
  heading_optional: "Heading (optional)",
  edit: "Edit",
  remove: "Remove",
  move: "Move",
  show: "Show",
  hide: "Hide",
  reset: "Reset to default",
  save: "Save",
  cancel: "Cancel",
  discard: "Discard",
  keep_editing: "Keep editing",
  discard_question: "Discard your changes?",
  loading: "Loading …",
  toggle_code: "Switch between form and code",
  no_card_editor: "Home Assistant's card editor is not available here.",
  section_empty: "This section is still empty. Fill it in or remove it.",
  save_failed: "Not saved",
  no_connection: "Home Assistant cannot be reached.",
  no_answer: "Home Assistant does not answer. The changes may have been saved all the same.",
  not_our_dashboard: "This page is no longer a Full House dashboard.",
  code_invalid: "The code of this card is not valid yet. Correct it or remove the card.",
  yaml_dashboard:
    "This dashboard is kept in a YAML file, which Home Assistant cannot change. Replace the popups in your file with this:",
  yaml_settings:
    "This dashboard is kept in a YAML file, which Home Assistant cannot change. Put this at the top level of your file, in place of an existing block full_house:",
  yaml_strategy:
    "This dashboard is kept in a YAML file, which Home Assistant cannot change. Replace the block strategy: in your file with this:",
  dashboard_settings: "Dashboard settings",
  strategy_description: "Builds itself from your rooms and devices.",
  card_room_name: "Full House Room",
  card_room_description: "Shows one room at a glance with its most important devices.",
  card_entity_name: "Full House Device",
  card_entity_description: "Shows one device with its usual control.",
  card_devices_name: "Full House Device List",
  card_devices_description: "Shows a list of devices with their switches and controls.",
  card_heading_name: "Full House Heading",
  card_heading_description: "Shows the title of a group of cards.",
  card_header_name: "Full House Header",
  card_header_description: "Shows a greeting or a room with what matters right now.",
  card_active_name: "Full House Active Now",
  card_active_description: "Shows everything but lights that is running right now.",
  card_hints_name: "Full House Hints",
  card_hints_description:
    "Shows what needs you: dangers, faults, upkeep, plants and low batteries.",
  card_moment_name: "Full House Moment",
  card_moment_description: "Shows what matters now. Set it up in the settings of the dashboard.",
  general: "General",
  title: "Title",
  name: "Name",
  icon: "Icon",
  path: "Address",
  // A group of the settings: the style of the dashboard and the background of that style.
  style_and_background: "Style and background",
  style: "Style",
  style_lamplight: "Lamplight – rooms glow in the light of their lamps",
  style_rooms: "Room colours – every room has its own",
  style_sky: "Sky – in front of the sky of the hour",
  style_focus: "Plain – one colour for what is on",
  style_theme: "Theme – in the colours of your Home Assistant theme",
  accent_color: "Colour of what is on",
  standard_color: "Standard colour",
  theme_color: "Use the colour of the theme instead of those of the lamps",
  weather: "Weather",
  rooms_note:
    "New rooms appear on their own. The first one is the largest once you have sorted them.",
  rooms_note_taken_over:
    "You arrange the rooms yourself on the dashboard. Name, icon and colour apply to all cards.",
  no_rooms: "No rooms yet. Assign your devices to areas in Home Assistant.",
  room_color: "Colour (shows in Lamplight, Room colours and Sky)",
  automatic_color: "Automatic colour",
  sort_by_name: "Sort by name",
  hidden_devices: "Hidden devices",
  hidden_note: "These entities do not appear anywhere on the dashboard.",
  hidden_note_taken_over:
    "These entities are missing from counts, popups and automatic buttons. Remove them yourself from lists on your pages.",
  left_out_hints: "Left-out hints",
  left_out_hints_note:
    "Hints about these entities do not appear, such as those about a battery, a part or a plant. Dangers always appear.",
  // A lamp, and the smart switch in the wall that gives it its power.
  light_pairs: "Lamp and switch",
  light_pairs_note:
    "Where a switch gives a lamp its power, both can be one light: the switch turns it on and off, the lamp dims it and gives it its colour. Choose both to connect them.",
  pair_switch: "Switch",
  pair_lamp: "Lamp",
  // Below the name of a lamp; {name} is its switch.
  pair_switched_by: "Switched by {name}",
  pair_rests:
    "Switched by {name}. Has no effect at the moment, because one of the two is hidden or missing, or they are in different areas.",
  // A button that parts a lamp and its switch again.
  release: "Release",
  pair_same: "Choose two different lights.",
  pair_taken: "One of the two is connected already. Release that pair first.",
  pair_other_area: "Not possible while they are in different areas.",
  // In the settings above the list of all pages; the other two after "Take control".
  pages_note:
    "All pages of this dashboard. Some appear by themselves as soon as there is enough for them; without a name of your own, they keep the usual one. The eye only hides a page in the bar at the bottom.",
  pages_note_by_hand:
    "The pages of this dashboard. A new name counts for tiles and the bar at the bottom; the title at the top of a page is a card that you change yourself. The eye only hides a page in the bar.",
  pages_note_without_bar:
    "The pages of this dashboard. A new name counts for their tiles; the title at the top of a page is a card that you change yourself.",
  add_page: "Add page",
  new_page: "New page",
  sections_note: "This page consists of sections. Change its content in the code of the dashboard.",
  popups: "Popups",
  popups_note:
    'Change title and icon here. For the content, open the popup on the dashboard and choose "Customise popup".',
  add_popup_device: "Add for a device",
  add_popup_kind: "Add for all devices of a kind",
  reset_content: "Reset content to default",
  no_form: "The form is not available here. Change the settings in the code of the dashboard.",
  not_applied: "The latest change does not count yet: {details}",
  pages: "Pages",
  bar_home: "Home",
  default_order: "Default order",
  program: "Program",
  phase: "Phase",
  resume: "Resume",
  unloaded: "Unloaded",
  program_running: "Running",
  program_paused: "Paused",
  program_waiting: "Starts later",
  program_finished: "Finished",
  program_stopped: "Stopped",
  program_off: "Off",
  done_at: "done at {time}",
  // A caption beside a time of day.
  title_done_at: "Done at",
  // What is left of the time, such as "42 min" or "1:20 h".
  minutes_left: "{value} min",
  hours_left: "{value} h",
  // Devices, doors, windows and detectors.
  count_not_reachable: { one: "{count} not reachable", other: "{count} not reachable" },
  // Heading above one or more devices.
  title_not_reachable: "Not reachable",
  // The state of one device, door, detector or alarm system.
  device_not_reachable: "Not reachable",
  // Devices, such as a finished washing machine or a dry plant.
  count_need_you: { one: "{count} needs you", other: "{count} need you" },
  // Names of devices. The form fits how many there are, which the text itself does not say.
  need_you_names: { one: "needs you: {names}", other: "need you: {names}" },
  // Heading above one or more devices.
  title_needs_you: "Needs you",
  all_done: "All done",
  maintenance_due: "Maintenance due",
  // The amount has its unit, such as "5 %" or "12 h".
  part_left: "{amount} left",
  part_used: "{amount} used",
  needs_care: "Needs care",
  plant_moisture_low: "Moisture too low",
  plant_moisture_high: "Moisture too high",
  plant_conductivity_low: "Nutrients too low",
  plant_conductivity_high: "Nutrients too high",
  plant_temperature_low: "Temperature too low",
  plant_temperature_high: "Temperature too high",
  plant_humidity_low: "Humidity too low",
  plant_humidity_high: "Humidity too high",
  plant_brightness_low: "Brightness too low",
  plant_brightness_high: "Brightness too high",
  // The state of one plant sensor.
  device_battery_low: "Battery low",
  all_closed: "All closed",
  // Doors, windows, locks and detectors that the dashboard keeps an eye on.
  count_watched: { one: "{count} watched", other: "{count} watched" },
  door_open: "Door open",
  window_open: "Window open",
  door_lock_silent: "Lock not reachable",
  // The drive of a gate or garage door.
  door_opener_silent: "Opener not reachable",
  // The sensor that tells whether a door or window is open.
  door_contact_silent: "Contact not reachable",
  without_area: "Other",
  topic_projects_technology: "Projects and technology",
  /** The tile and the page with prices, meters, the air outside, warnings and wishes for films. */
  topic_good_to_know: "Good to know",
  // The pages Projects and Technology, up to `show_to_everyone_note`. Projects are those of
  // software. First headings.
  title_month: "This month",
  // In place of "This month" where no value is about a month.
  title_glance: "At a glance",
  title_recently_active: "Recently active",
  // Computers, not people who serve.
  title_servers: "Servers",
  // Space for data.
  title_storage: "Storage",
  title_internet: "Internet",
  // Routers, watched addresses, the backup and the like, below the servers and the internet.
  title_network: "Network and services",
  // An automatic build or test run of a project.
  build_failed: "Build failed",
  build_running: "Build running",
  // Tickets of an issue tracker that are open.
  tickets_critical: { one: "{count} critical ticket", other: "{count} critical tickets" },
  // Pull requests, which wait for somebody to look at them.
  pulls_open: { one: "{count} pull request open", other: "{count} pull requests open" },
  // Captions below a number, for all projects of one integration together.
  figure_commits: "Commits",
  figure_commits_week: "Commits in 7 days",
  figure_open: "Tickets open",
  figure_solved: "Tickets solved",
  figure_solved_week: "Tickets solved in 7 days",
  // Behind such a caption, parted by a dot, where not every project tells its number: "2 of 3 projects".
  figure_of_projects: { one: "{known} of {count} project", other: "{known} of {count} projects" },
  // What one project says of itself, parted by dots.
  commits_month: { one: "{count} commit this month", other: "{count} commits this month" },
  commits_week: { one: "{count} commit in 7 days", other: "{count} commits in 7 days" },
  tickets_open: { one: "{count} ticket open", other: "{count} tickets open" },
  // Tickets; follows how many are open.
  solved_month: { one: "{count} solved this month", other: "{count} solved this month" },
  solved_week: { one: "{count} solved in 7 days", other: "{count} solved in 7 days" },
  // {when} is such as "today" or "3 days ago".
  last_active: "active {when}",
  // The project that was worked on last, and when.
  last_project: "Last: {name}, {when}",
  count_projects: { one: "{count} project", other: "{count} projects" },
  // A line that opens them.
  more_projects: { one: "{count} more project", other: "{count} more projects" },
  // The same for servers, storages or whatever needs the user.
  more_entries: { one: "{count} more", other: "{count} more" },
  // Programs and virtual machines on servers.
  services_running: { one: "{count} service running", other: "{count} services running" },
  // How busy a server is; {percent} has its sign, such as "18 %".
  load_cpu: "CPU {percent}",
  // Working memory, not storage.
  load_memory: "Memory {percent}",
  // {free} is such as "3.7 TB".
  storage_full: "{percent} full",
  storage_full_free: "{percent} full, {free} free",
  storage_free: "{free} free",
  // What a device or a service reports of itself.
  fault: "Fault",
  // Captions below a number; {unit} is such as "Mbit/s" or "ms". From the internet, to it, and how
  // fast it answers.
  net_down: "{unit} down",
  net_up: "{unit} up",
  net_latency: "{unit} latency",
  // In place of the list "Needs you".
  nothing_needs_you: "Nothing needs you",
  // The large word on a tile while nothing needs the user: of projects, and of servers and
  // storages.
  quiet: "Quiet",
  all_running: "Running",
  count_servers: { one: "{count} server", other: "{count} servers" },
  // Places that hold data, such as disks.
  count_storages: { one: "{count} storage", other: "{count} storages" },
  // What is wrong and with what, such as "Build failed: notes".
  need_of: "{need}: {name}",
  // In place of the content of the page.
  admins_only:
    "This page is for administrators. In the settings of the dashboard they can show it to everybody.",
  // In the settings, in the rows of both pages. The note begins with their usual names.
  show_to_everyone: "Show to everybody",
  show_to_everyone_note:
    "Counts for Projects and Technology together. Otherwise only administrators see these pages. This keeps the dashboard tidy and is no protection: every user of Home Assistant can still read the values.",
  // The page Activity: what a watch, a phone or a scale says about one person, up to
  // `activity_note`. Steps are those that somebody walked.
  steps_today: "Steps today",
  // The same, last told at {time}, such as "08:15".
  steps_today_at: "Steps today, as of {time}",
  steps: "Steps",
  none_today: "No values from today yet",
  // Nothing can be read, and nobody knows whether there was anything today.
  no_values_now: "No values at the moment",
  age_unknown: "It is not known at the moment from when the values are",
  // {when} is a time of today, or a day, such as "Monday", with or without a time.
  last_synced: "Last synchronised: {when}",
  last_new_value: "Last new value: {when}",
  // In place of the text above, where nobody knows when it was.
  long_unchanged: "No new value for a long time",
  title_week: "The last seven days",
  // What the numbers above the bars are, such as "9.1" for 9,100 steps.
  steps_in_thousands: "Steps in thousands",
  // Captions below a number, such as "4.6 km", "9" and "320 kcal".
  distance: "Distance",
  floors: { one: "Floor", other: "Floors" },
  // Energy that the body used by moving.
  calories_active: "Active",
  title_sleep: "Sleep",
  last_night: "Last night",
  // How long somebody slept deeply, dreamed, slept lightly or lay awake.
  sleep_deep: "Deep",
  sleep_rem: "REM",
  sleep_light: "Light",
  sleep_awake: "Awake",
  title_nights: "The last seven nights, in hours",
  title_pulse: "Pulse",
  title_weight: "Weight",
  title_pulse_weight: "Pulse and weight",
  resting_pulse: "Resting pulse",
  pulse_range: "Between {low} and {high} in seven days",
  // A heading above what a device has not told for days.
  title_silent: "Without values for a while",
  // In place of the content of the page.
  only_for_person: "Only the person whom the values of this page are about can see them.",
  // In the settings, in the row of the page.
  activity_note:
    "This page appears by itself, and only for the person whose watch, phone or scale it is. This keeps the dashboard tidy and is no protection: every user of Home Assistant can still read the values.",
  hide_weight: "Hide the weight",
  config_owners: "needs entries such as the id of a device: person.ada",
  // What a device tells, without any value. {what} is a list of the texts below.
  found_tells: "Tells {what}",
  found_tells_whose:
    "Tells {what}. Whose is it? Only this person sees the values on the dashboard.",
  kind_steps: "steps",
  // Floors, distance and active time.
  kind_movement: "other movement",
  kind_pulse: "pulse",
  kind_sleep: "sleep",
  kind_weight: "weight",
  // Such as body fat or blood pressure.
  kind_body: "other values of the body",
  // Whose a watch, a phone or a scale is.
  found_owner: "Belongs to {name}",
  found_owner_without_user: "{name} has no user in Home Assistant, so nobody sees the values",
  // Why a source is on the page that its heading names.
  found_by_values: "Recognised by its values",
  found_too_little: "Recognised, but too little for a page so far",
  // What is known of energy, with the page "Good to know" as it is called above.
  found_one_noted: "One value, under Good to know. Three are enough for a page",
  found_two_noted: "Two values, under Good to know. Three are enough for a page",
  // The same for what counts for a page and is not under "Good to know", such as a socket.
  found_few_values: "Too little for a page. Three values are enough",
  config_names:
    "needs entries such as development: Work, with the keys today, household, security, development, technology and activity",
  // The tile and the page of energy, up to `week_measured`. The grid is that for electricity. The
  // first two stand below a power, such as "400 W", and begin the line of the tile.
  from_grid: "from the grid",
  into_grid: "into the grid",
  // In their place where no meter knows the whole home; {count} are the devices that answer now.
  measured_at: { one: "measured at {count} device", other: "measured at {count} devices" },
  // Captions below a power: what the home uses now, and what its solar panels give.
  use: "Use",
  solar: "Solar",
  // The same in the line of the tile, with the power, such as "1.8 kW".
  solar_power: "Solar {power}",
  // Captions below a power: what the battery of the home gives, or what it is charged with.
  from_battery: "from the battery",
  into_battery: "into the battery",
  // The names of two lines: what electricity costs, and how much CO₂ comes with it.
  price_now: "Price now",
  carbon_of_grid: "CO₂ of the grid",
  // Where only that price is known, in place of "Price now".
  price_next_hour: "Price in the next hour",
  // Beside an energy, such as "5,000 kWh": all that a meter ever counted, not the use of a day.
  meter_reading: "Meter reading",
  // Behind the price of now, parted by a dot; {price} is such as "0.24 €/kWh".
  next_hour_price: "Next hour {price}",
  // Grams of CO₂; {amount} is a whole number.
  carbon_per_kwh: "{amount} g per kilowatt-hour",
  // Headings. The last one is above the devices with the highest power.
  title_electricity: "Electricity",
  title_week_measured: "Measured in the last seven days",
  title_uses_most: "Uses most right now",
  // A line that opens the whole list; {count} are all devices that measure what they use.
  all_devices: { one: "{count} device", other: "All {count} devices" },
  // Captions below an energy, such as "4.2 kWh", and below an amount of money.
  solar_today: "Solar today",
  cost_today: "Cost today",
  // What the numbers above the bars of seven days are: what the home used, what it took from the
  // grid, or what devices measured that have a counter of their own.
  week_use: "Use in kilowatt-hours",
  week_from_grid: "From the grid, in kilowatt-hours",
  week_measured: "Measured at devices, in kilowatt-hours",
  no_danger: "No danger",
  danger_smoke: "Smoke",
  danger_carbon_monoxide: "Carbon monoxide",
  danger_gas: "Gas",
  danger_moisture: "Water",
  danger_alarm: "Alarm",
  // Behind a danger, such as "Smoke · Detector not reachable": it was told before the silence.
  detector_silent: "Detector not reachable",
  alarm_system_silent: "Alarm system not reachable",
  topic_household: "Household",
  topic_security: "Security",
  topic_home: "At home",
  topics: "Topics",
  people: "People",
  // Where a person is, after a name and a colon, or alone and then with a capital letter.
  at_home: "at home",
  away: "away",
  name_at_home: "{name} at home",
  name_away: "{name} away",
  // How many people are at home, and of how many it is not known.
  count_at_home: { one: "{count} at home", other: "{count} at home" },
  nobody_home: "Nobody at home",
  count_unsure: { one: "{count} unsure", other: "{count} unsure" },
  not_sure: "Not sure",
  not_assigned: "Not assigned",
  assign_devices: "Assign your devices to areas in Home Assistant, and they become rooms.",
  // On the page of the devices without a room, below its title.
  assign_to_room:
    "Assign these devices to the area of a room in Home Assistant, and they appear there. Hide what you do not need in the settings of the dashboard.",
  devices_without_room: {
    one: "{count} device without a room",
    other: "{count} devices without a room",
  },
  done: "Done",
  reachable_again: "Reachable again",
  detectors: "Detectors",
  all_day: "All day",
  // Why the moment area shows what it does. {time} is a time of day such as "14:00": when the
  // event of the calendar starts.
  moment_in_calendar: "{time} in the calendar",
  // {time} is when what is shown ends.
  moment_until: "until {time}",
  // {time} is when something else of today starts.
  moment_from: "from {time}",
  // The names of two tiles of the moment area and what one says while it waits. They stand in a
  // small tile on one line, so each must be short: at most about eleven letters.
  moment_weather: "Weather",
  moment_security: "Security",
  moment_loading: "Loading …",
  // The state of a tile of the moment area: no event of the calendars is coming up.
  moment_no_events: "No events",
  // The state of a tile of the moment area: no task of the to-do lists is open.
  moment_no_tasks: "Nothing to do",
  // The same when a to-do list cannot be read. It stands in a small tile, so it has to be short.
  moment_tasks_unreadable: "Tasks not readable",
  // The state of the tile "Lights" of the moment area: none of the lights is on.
  moment_lights_off: "All off",
  // On a tile of the moment area, for a lamp whose switch is on. The long text is `lamp_not_reachable`.
  moment_lamp_not_reachable: "Lamp not reachable",
  // The state of the tile with the next event: a calendar cannot be read.
  // This and the next two stand in a small tile, so they have to be short.
  moment_calendar_unreadable: "A calendar is not readable",
  // The state of the tile for tasks: {count} tasks of the to-do lists are open.
  moment_open_tasks: { one: "{count} task open", other: "{count} tasks open" },
  // The state of the tile "Lights": {count} lights are on.
  moment_lights_on: { one: "{count} light on", other: "{count} lights on" },
  // Instead of the moment area, where somebody has put its card into its own content.
  moment_nested: "This area cannot contain itself.",
  // The moment area has neither a tile nor a card to show.
  moment_nothing: "Nothing right now",
  // The name of the moment area while none of its rules applies.
  moment_otherwise: "At home",
  // The button in its head that opens a popup with the content that did not fit.
  show_all: "Show all",
  // What the button with the dots does, for a screen reader. The area shows one content of several
  // of the day: {place} is the number of the one that is shown, {count} is how many there are.
  moment_next: "Show what comes next ({place} of {count})",
  // The settings of the moment area: the title of their group, like the name of the card.
  moment: "Moment",
  moment_note:
    "An area above the rooms that shows what matters now. The first rule that applies counts.",
  moment_enabled: "Show the area",
  moment_height: "Height",
  // The heights to choose from.
  moment_height_small: "Small",
  moment_height_medium: "Medium",
  moment_height_large: "Large",
  // Buttons that add a rule, which applies at a time of day, on a date or during events of a
  // calendar.
  moment_add_time: "Add time",
  moment_add_date: "Add date",
  moment_add_calendar: "Add calendar",
  moment_suggest: "Fill in suggestions",
  // {names} are the names of the rules that were added, such as "Morning, Day, Evening".
  moment_suggested: "Added: {names}",
  moment_suggested_none: "The suggestions are already there.",
  // The names of the rules that are suggested, each for a part of the day.
  moment_morning: "Morning",
  moment_day: "Day",
  moment_evening: "Evening",
  // The name of a new rule until the user gives it another one.
  moment_new_rule: "New rule",
  // The last row below the rules: what is shown when none of them applies.
  moment_else: "Otherwise",
  // What decides when a rule applies: the time, the date or a calendar.
  moment_kind: "Kind of rule",
  moment_time: "Time",
  moment_date: "Date",
  // From which time until which time a rule applies.
  moment_start: "From",
  moment_end: "Until",
  moment_weekdays: "Only on these days",
  moment_first_day: "First day",
  moment_last_day: "Last day",
  moment_yearly: "Every year",
  moment_calendar: "Calendar",
  moment_search: "Only events with this text",
  // How long a rule applies already before an event of the calendar, and still after it.
  moment_before: "Minutes before",
  moment_after: "Minutes after",
  moment_content: "Content",
  moment_content_tiles: "Devices and information",
  moment_content_cards: "Own cards",
  // What an area can show besides single devices, and two of the choices.
  moment_words: "Information",
  moment_word_events: "Next event",
  moment_word_tasks: "Open tasks",
  moment_devices: "Devices",
  // A note at the rule that applies at the moment, after when it does, such as "05:00 – 10:00 ·
  // Applies now".
  moment_now: "Applies now",
  moment_calendar_failed: "This calendar cannot be read.",
  moment_no_content: "Nothing of this is there, so the rule is skipped.",
  // The same for "Otherwise", which is never skipped: the area then picks its content.
  moment_otherwise_gone: "Nothing of this is there, so the area chooses for itself.",
  // {card} is the name of the card as Home Assistant lists it in its picker.
  moment_needs_card: 'Add the card "{card}" to the page to see the area.',
  tomorrow: "Tomorrow",
  // A weekday or "Tomorrow", then a time, such as "Tomorrow 15:00".
  day_and_time: "{day} {time}",
  in_minutes: "in {value} min",
  in_hours: "in {value} h",
  today: "Today",
  open_tasks: { one: "{count} task open", other: "{count} tasks open" },
  overdue: "Overdue",
  no_date: "No date",
  nothing_planned: "Nothing planned",
  no_open_tasks: "No open tasks",
  calendar_unreadable: "A calendar cannot be read",
  // On one line beside the date, so it has to be short.
  calendar_unreadable_short: "A calendar is not readable",
  tasks_unreadable: "The tasks cannot be read",
  list_unreadable: "This list cannot be read",
  // The page Today: names the two buttons for its views, for screen readers.
  view: "View",
  view_agenda: "Agenda",
  view_month: "Month",
  // The two arrows that go to other days or another month, for screen readers.
  earlier: "Earlier",
  later: "Later",
  // Names the buttons that switch single calendars off, for screen readers.
  calendars: "Calendars",
  // In place of the events of any days, also past ones.
  no_events: "No events",
  no_calendar_selected: "No calendar is selected",
  // On the page of Today, above the next day for each kind of waste.
  waste_collection: "Waste collection",
  // Above the next bus or train of each stop or connection.
  departures: "Departures",
  // One calendar or several.
  calendars_unreadable: "Cannot be read: {names}",
  // Two times, or two dates with their times.
  from_to: "{start} – {end}",
  // An event over several days, on its first and on its last day.
  from_time: "from {time}",
  until_time: "until {time}",
  // Events of a day in the month grid, for screen readers.
  day_events: { one: "{day}, {count} event", other: "{day}, {count} events" },
  // Captions in the details of an event.
  event_when: "When",
  event_calendar: "Calendar",
  event_place: "Place",
  event_description: "Description",
  // Tasks of a to-do list: the last line of a list on the page Today.
  more_tasks: { one: "and {count} more", other: "and {count} more" },
  // Hints: the button below the first ones.
  more_hints: { one: "and {count} more", other: "and {count} more" },
  // Parts of a device to replace, such as filters and brushes. `{first}` has the names of the first
  // ones, or the level of the most worn one, such as "3 %".
  parts_and_more: { one: "{first} and {count} more", other: "{first} and {count} more" },
  // Names of integrations and devices, the first ones in `{first}`.
  sources_and_more: { one: "{first} and {count} more", other: "{first} and {count} more" },
  // Devices of an integration: the last line of a list.
  more_devices: { one: "and {count} more", other: "and {count} more" },
  leave_out: "Leave out",
  level_left: "What is left",
  level_used: "What is used up",
  add_switch: "Add a switch",
  remove_switch: "Remove the switch",
  found: "What was found",
  found_note:
    "The dashboard has chosen this by itself. Here you see why, and you can correct it. Your choice is saved at once. What you leave out here stays in its room.",
  found_note_read:
    "The dashboard has chosen this by itself. Here you see why. Only administrators can change it.",
  found_note_read_by_hand:
    "The automatic selection finds this. Only administrators can change it. New tiles, cards and pages no longer appear by themselves, because this dashboard is edited by hand.",
  found_note_editing:
    "The automatic selection finds this. Finish editing the dashboard to correct it here.",
  found_note_fixed:
    "This dashboard has no settings of its own, so nothing can be chosen here. The page shows what the automatic selection finds.",
  found_note_by_hand:
    "The automatic selection finds this. You can correct it, and your choice counts at once for the cards that are on your dashboard. New tiles, cards and pages no longer appear by themselves, because you edit it by hand now.",
  // {security} and {household} are the names of these two pages, which the user can choose.
  found_no_tile:
    "Your dashboard has no tile for these devices, and no list of {security} or {household} that always shows them. What has a room stays in it.",
  // The text above and one more sentence.
  found_no_tile_but_header:
    "Your dashboard has no tile for these devices, and no list of {security} or {household} that always shows them. What has a room stays in it. The header card says when these devices need you.",
  found_no_tile_but_header_and_hints:
    "Your dashboard has no tile for these devices, and no list of {security} or {household} that always shows them. What has a room stays in it. The header card and the card with the hints say when these devices need you.",
  found_alone:
    "A single device gets no topic of its own. It stays in its room, and the home view says when it needs you.",
  found_nothing:
    "Nothing has been found for the topics yet. Washing machines, windows, plants, calendars and the like appear here by themselves.",
  // A heading above questions.
  found_suggested: "Could be useful",
  found_suggested_note: "The dashboard recognised these, but does not know if you want them.",
  // Fields of life: headings, and buttons that say where something belongs. Projects are those of software.
  field_activity: "Activity",
  field_health: "Health",
  field_technology: "Technology",
  field_development: "Projects",
  field_energy: "Energy",
  field_media: "Media",
  field_environment: "Environment",
  // What a source of values is. Its page does not exist yet and comes with a later version.
  found_recognised: "Recognised, its page follows",
  found_accepted: "Accepted, its page follows",
  // A field is one of the seven above, not a topic.
  found_left_out_with_field: "Left out with its field",
  // In place of the name of a device with values about somebody's health.
  found_private_device: "A private device",
  found_no_page: "Without a page yet",
  found_browser: "A browser that shows the dashboard",
  // What several lines of the same kind are together, with their number.
  found_browsers: { one: "{count} browser", other: "{count} browsers" },
  found_field_sources: { one: "{count} source", other: "{count} sources" },
  // Such as repositories.
  found_field_devices: { one: "{count} device or project", other: "{count} devices or projects" },
  // `{things}` is the text above, with its number.
  found_integrations: {
    one: "{count} integration, {things}",
    other: "{count} integrations, {things}",
  },
  // `{what}` is a list of the texts below, such as "volume and pressure". Write them as they fit here.
  found_measures: "Measures {what}, fits no topic",
  class_volume_storage: "fill level",
  class_volume: "volume",
  class_volume_flow_rate: "flow",
  class_water: "water use",
  class_gas: "gas use",
  class_monetary: "costs",
  class_ph: "pH",
  class_precipitation: "precipitation",
  class_pressure: "pressure",
  // The name of a question; {room} is the room of both.
  found_pair: "Lamp and switch · {room}",
  found_pair_question: "Does {switch} give {lamp} its power? Connected, they are one light.",
  connect: "Connect",
  keep_apart: "Do not connect",
  // What applies to a lamp and its switch after an answer.
  found_connected: "Now one light",
  found_apart: "Not connected",
  // What the power of a smart plug looks like. The texts are below the name of the plug.
  machine_cooling: "Refrigerator or freezer",
  machine_dishwasher: "Dishwasher",
  machine_washing_machine: "Washing machine",
  found_machine_cooling:
    "Is a refrigerator or a freezer plugged in here? Its power looks like it. If so, its card has no switch, because one tap could turn it off.",
  found_machine_dishwasher:
    "Is a dishwasher plugged in here? Its power looks like it. If so, its card has no switch, because one tap could stop a program.",
  found_machine_washing_machine:
    "Is a washing machine plugged in here? Its power looks like it. If so, its card has no switch, because one tap could stop a program.",
  is_machine: "Yes",
  is_no_machine: "No",
  // Devices without a room, and the one in which they seem to be. {device} is in that room already.
  found_rooms: "Room suggested",
  found_rooms_note:
    "The past suggests where these devices are; in Home Assistant they had no room. What you do not enter there is known to this dashboard alone. A line with “Perhaps” is a question and counts only once you enter the room.",
  found_room_reason: "{room}, because it goes with {device}",
  // The same, but not sure enough to count without an answer.
  found_room_maybe: "Perhaps {room}: it seems to go with {device}",
  // A sensor whose past leaves several rooms open. Below it: a button for each likely room, then these two.
  found_room_asked: "Which room is it in? Your answer is entered in Home Assistant.",
  // Opens the list of all other rooms.
  other_room: "Another room",
  // The answer that it is in none, such as in the garden.
  no_room: "No room",
  store_room: "Enter in Home Assistant",
  wrong_room: "Not there",
  found_room_stored: "Entered in Home Assistant: {room}",
  // The dashboard is a file, which only the user can change.
  found_room_stored_file:
    "Entered in Home Assistant: {room}. To take it back here later, copy the lines below into the file first.",
  found_room_refused: "No room is assumed",
  found_room_assumed: "Assumed in {room}",
  // After the answer, until Home Assistant shows the area. Claims nothing about what is assumed meanwhile.
  found_room_pending: "Not in Home Assistant yet: {room}",
  // Forgets that the user has said no to a room or a machine.
  ask_again: "Ask again",
  // Below the name of a device or a switch, after "ask_again".
  found_asks_again: "May be asked about again",
  found_where: "Where does it belong?",
  leave_all_out: "Leave all out",
  add_source: "Add",
  found_shown: "Shown",
  found_none: "Nothing so far",
  found_unsure: "Unsure",
  found_unsure_note:
    "The dashboard recognised these only in part, so it does not use them in the topics. Tap a name to look at the device.",
  found_feeds: "Lamps behind a switch",
  found_feeds_note:
    "The past tells that these lamps only have power while this switch is on. This is only for your information.",
  // {device} is the switch.
  found_fed_by: "Gets its power from {device}",
  found_sockets: "Sockets of machines",
  found_sockets_note:
    "These sockets and switches measure power, or switch others that do. They switch a machine themselves, or may supply one, because both are in the same room or one of them has no room. Without your choice, their cards have no switch, because one tap could stop a program. With a switch on the card, one tap switches without a question.",
  found_left_out: "Left out",
  found_program: "Runs a program",
  found_cleans: "Cleans by itself",
  found_mows: "Mows by itself",
  found_wears: "Has parts to replace",
  found_part: "Part to replace",
  found_opens: "Can stand open",
  found_guards: "Guards the home",
  found_danger: "Warns of danger",
  found_care: "A plant to look after",
  found_events: "Calendar",
  found_tasks: "To-do list",
  found_person: "Person",
  // What stands beside the people because it has a tracker; an animal is mostly a pet.
  found_vehicle: "Vehicle",
  found_animal: "Animal",
  found_tracker: "Tracker",
  found_chosen: "Chosen by you",
  found_read_left: "Read as what is left",
  found_read_used: "Read as what is used up",
  found_no_switch: "No switch on its card",
  found_has_switch: "Switch on its card",
  found_ask_level:
    "Is this what is left of the part, or what is used up? What is left falls over time, what is used up rises.",
  found_ask_building:
    "Is this a window or door of your home? It may also belong to a device, such as a fridge or a car.",
  found_ask_program:
    "Is this a machine of your household, such as a washing machine? It may also be a printer or a computer.",
  found_by_user: "Left out by you",
  // {today} is the name of the page Today, which the user can choose.
  found_default_list:
    "Home Assistant sets this list up by itself. It appears in {today} as soon as there is a calendar or another list.",
  found_today_gone: "Your dashboard has no card for today any more",
  // The count is always 20.
  found_too_many:
    "This service has more than {count} of them, and only the first {count} are shown",
  found_counting: "Week numbers and the like are left out",
  found_only_counts: "Only counts days, such as workdays, and has no events of yours",
  found_schedule: "The schedule of a device, not a calendar of yours",
  found_mirror:
    "You cannot both add and delete tasks here, so it probably only repeats those of another service",
  found_service: "Belongs to a service, not to a device in your home",
  found_topic_hidden: "You have hidden this topic in the code of the dashboard, under topics: hide",
  found_no_topic: "You want to see this, but there is no topic for it yet",
  found_presence_automatic: "Automatic",
  found_presence_asked:
    "This helper says whether somebody is at home. Whom does it mean? Leave it out if it means nobody in particular.",
  found_presence_for: "Now tells whether {name} is at home",
  // Helpers of Home Assistant, such as a switch or a group.
  found_helpers: { one: "{count} helper for presence", other: "{count} helpers for presence" },
  found_checking: "The sources are being checked",
  found_source: "Source: {name}",
  found_combines: "Combines several sources",
  found_helper: "A helper for presence",
  found_agreed: "The reliable sources agree",
  found_steady: "Steady, changes in 7 days: {count}",
  found_used: "Used by an automation or a helper",
  found_disputed: "Not sure, the sources contradict each other",
  found_person_itself: "Person in Home Assistant",
  // The next four follow the name of a source and a colon.
  found_source_unknown: "says nothing right now",
  found_source_stale: "no new position for more than a day",
  found_source_jumpy: {
    one: "changes too often, {count} time in 7 days",
    other: "changes too often, {count} times in 7 days",
  },
  found_source_no_history: "less than two days of history",
  found_now_in: "Now shown in",
  found_now_without_tile: "Now included, without its own tile",
  found_now_left_out: "Now left out",
  found_with_device: "Left out with its device",
  found_settled: "Settled by another choice",
  found_not_saved: "Not saved, see below",
  found_yaml:
    "This dashboard is kept in a YAML file, which Home Assistant cannot change. Put this into your file under strategy:, in place of topics, light_pairs or assumed_rooms if it is already there.",
  // `{things}` is one of the texts below, with its number.
  found_same_kind: "{things} of the same kind",
  found_programs: { one: "{count} machine", other: "{count} machines" },
  found_cleaners: { one: "{count} robot", other: "{count} robots" },
  found_worn: {
    one: "{count} device with parts to replace",
    other: "{count} devices with parts to replace",
  },
  found_parts: { one: "{count} part to replace", other: "{count} parts to replace" },
  found_openings: {
    one: "{count} window, door or lock",
    other: "{count} windows, doors and locks",
  },
  found_alarms: { one: "{count} alarm system", other: "{count} alarm systems" },
  found_detectors: { one: "{count} detector", other: "{count} detectors" },
  found_plants: { one: "{count} plant", other: "{count} plants" },
  found_calendars: { one: "{count} calendar", other: "{count} calendars" },
  found_lists: { one: "{count} to-do list", other: "{count} to-do lists" },
  // Sensors on doors and windows, not people.
  found_contacts: { one: "{count} contact", other: "{count} contacts" },
  found_socket_list: { one: "{count} socket", other: "{count} sockets" },
  found_people: { one: "{count} person", other: "{count} people" },
  // Kinds of waste with a date of their own.
  found_collections: { one: "{count} collection", other: "{count} collections" },
  // Stops or connections of public transport.
  found_departures: { one: "{count} connection", other: "{count} connections" },
  // Vehicles, animals and others that stand beside the people.
  found_trackers: { one: "{count} tracker", other: "{count} trackers" },
  found_devices: { one: "{count} device", other: "{count} devices" },
  found_entities: { one: "{count} entity", other: "{count} entities" },
  further_values: { one: "{count} further value", other: "{count} further values" },
  // `{values}` is the text above, with its number.
  of_integrations: {
    one: "{values} of {count} integration",
    other: "{values} of {count} integrations",
  },
  // `{values}` is the text above, with both numbers; `{count}` are further values.
  and_without_integration: {
    one: "{values} and {count} without one",
    other: "{values} and {count} without one",
  },
  without_integration: "Without an integration",
  found_rest_note:
    "The topics have no use for these. Lights, heating and other devices of your rooms are among them and stay there. Most of the others, such as the values of a phone, a tablet or a car, say little about your home and are only counted here. That is no fault.",
  // Why something in that list is no question at the moment, after what it is and a dot.
  waits_outdated: "No current value",
  waits_later: "Other questions come first",
  waits_shown: "Already shown elsewhere",
  found_link_note: "See why something is shown or left out, and correct it.",
  found_unsaved: "Save your changes first. They are lost when you open this page.",
  hide_found: 'Hide "What was found"',
  hide_found_note: "All links to this page go away. What you have chosen there still counts.",
  room: "Room",
  entity: "Entity",
  attribute: "Attribute",
  attribute_note: "Empty: the state",
  room_note: "Rooms are the areas with devices in Home Assistant",
  as_room: "Empty: as in the room",
  as_device: "Empty: as on the device",
  room_color_note:
    "Without a choice: as in the room. The styles Plain and Theme show no room colours.",
  wide: "Twice as wide",
  subtitle: "Second line",
  subtitle_note: 'Empty: what goes on in the room, such as "2 lights on"',
  subtitle_entity: "Second line from an entity",
  subtitle_entity_note: "Shown while the text above is empty",
  hide_subtitle: "Hide the second line",
  value_entity: "Value at the top right",
  value_note: "Empty: the temperature of the room",
  hide_value: "Hide the value",
  buttons: "Buttons (without any: automatic selection)",
  hide_buttons: "Hide the buttons",
  buttons_take_over: "Use automatic selection as a start",
  buttons_automatic: "Back to automatic",
  tap: "Tap",
  tap_room_note:
    "Default: opens the page of the room, or a popup with its devices where there is no page",
  tap_button_note:
    "Default: switches a light, runs a scene, a script or a button, and opens the popup of everything else. Holding opens the popup in browsers that report it.",
  tap_device_note: "Default: opens the popup",
  device_name_note: "Empty: the name of the device, without that of its room",
  robots: "All robots",
  robots_note:
    'The robots that vacuum, mop or mow, as chosen under "What was found". Choosing devices above turns this off.',
  full_name: "Show the full name",
  full_name_note: "Also with the name of the room in it",
  device_color_note:
    "Without a choice: the colour of the device. The styles Plain and Theme keep their own colour.",
  hide_control: "Hide slider and buttons",
  hide_control_note: "The switch stays",
  areas_note: "Empty: all rooms",
  exclude: "Never show",
  // In the editor of the card "Active now".
  active_row: "Show as one row to swipe",
  active_row_note: "Always equally high, for a phone",
  header_room_note: "Empty: the greeting and the state of the whole home",
  greeting_note: "Empty: the greeting",
  hide_date: "Hide the date",
  next_event: "Show the next event beside the date",
  next_event_note: "Without an event: how many tasks are open",
  hide_chips_note: "The others appear when they have something to say",
  chip_people: "Who is at home",
  chip_dark_mode: "Switch for light and dark",
  chip_hints: "Hints",
  chip_problems: "Problems (where no hints are shown)",
  chip_openings: "Open windows and doors",
  chip_device: "Devices that need you or are not reachable",
  chip_batteries: "Low batteries (where no hints are shown)",
  chip_temperature: "Temperature",
  chip_humidity: "Humidity",
  chip_presence: "Presence",
  hints_card_note:
    "This card has no settings of its own. What you leave out in the settings of the dashboard is missing here, too.",
  heading: "Heading",
  config_required: "is required",
  config_view: "needs a title",
  config_view_content:
    "needs either cards or sections, and a type that fits; panels and strategies are not possible",
  config_view_segment:
    'must be a text of letters, digits, "-" and "_", such as energy; numbers are not possible',
  config_view_reserved:
    'must not begin with "room-" or be that of a topic, such as topic-today; these paths belong to the rooms and topics',
  config_view_path: "is used twice; every page needs its own path",
  config_style: "must be lamplight, rooms, sky, focus or theme",
  config_list: "must be a list",
  config_color: 'must look like "90, 160, 110"',
  config_section: "must be a name or a section with a type",
  config_section_name:
    "must be one of controls, members, upkeep, history, device or a section with a type",
  config_section_type: "has an unknown type; use cards, entities or text",
  config_cards: "needs a list of cards",
  config_entities: "needs a list of entities such as light.kitchen",
  config_topics: "needs entries such as show, leave_out or hide",
  config_presence: "needs entries such as person.ada: binary_sensor.ada_home",
  config_fields: "needs entries such as development: show or health: leave_out",
  config_sources: "needs entries such as github: development or github: leave_out",
  config_machines:
    "needs entries such as switch.kitchen_socket: dishwasher, with cooling, dishwasher, washing_machine or false",
  config_assumed_rooms: "needs entries of the id of a device and false or the id of an area",
  config_light_pairs:
    "needs entries such as light.hall_switch: light.hall_lamp, or false in place of the lamp",
  config_light_pair_twice: "contains a light that is in another entry already",
  config_hints: "needs an entry leave_out",
  config_topic: "can only contain today, household, activity, development, technology and security",
  config_bar: "needs entries such as hide or order",
  config_paths: "must be a list of paths such as topic-today",
  config_text: "needs a text",
  config_flag: "must be true or false",
  config_entity: "needs an entity such as light.kitchen",
  config_areas: "needs a list of area ids",
  config_action: "needs an action such as action: toggle",
  config_buttons: "needs a list of entries with an entity",
  config_list_of: "must be a list of:",
  // The settings of the moment area; the names of its parts, types and words stay as they are.
  config_moment: "must have the parts enabled, height, rules or otherwise",
  config_height: "must be small, medium or large",
  config_name: "must be a text that is not empty",
  config_moment_content: "can have either tiles or cards, not both",
  config_moment_tiles:
    "must be a list of entity ids or the words events, tasks, weather, lights and openings",
  config_when: "must have the type time, date or calendar",
  config_time: 'must be a time in quotes, such as "18:00"',
  config_date: 'must be a day in quotes, such as "12-24" or "2026-12-24"',
  config_date_end: "must have the same form as from, and must not be before it if it has a year",
  config_weekdays: "must be a list of mon, tue, wed, thu, fri, sat and sun",
  config_calendar: "must be the id of a calendar",
  config_minutes: "must be a number from 0 to 180",
  // Mistakes in `backgrounds`. Each follows the path it is about, such as backgrounds.sky.veil.
  // What is written in the configuration (names, keys, values) is never translated.
  config_background_style: "must belong to a style: lamplight, rooms, sky, focus or theme",
  config_background: "needs either colors or image, or these for morning, day, evening or night",
  config_background_colors: 'needs one to eight colours such as "#2a7b9b 50" or "90, 160, 110"',
  config_background_image: "needs a media-source:// id or an address that starts with a single /",
  config_background_camera: "cannot be a camera; choose a still picture",
  config_background_veil: "must be a number from 0 to 100, and only goes with a picture",
  config_background_shape: "must be linear or radial, and only goes with colours",
  config_background_angle: "must be a number of degrees, and only goes with colours",
  // The editor for the colours of a background. The bar shows the gradient, with a point per colour.
  gradient_note: "Tap the bar to add a colour, and drag a point to move it.",
  gradient_colors: "Colours of the gradient",
  // The name of a point on the bar, read aloud; {color} is a code such as #2a7b9b.
  gradient_point: "Colour {number}: {color}",
  // Names of the fields in the row of a colour, read aloud. The first opens a picker.
  gradient_pick: "Choose colour {number}",
  gradient_color_text: "Colour {number} as text",
  gradient_place: "Place of colour {number} in percent",
  gradient_remove: "Remove colour {number}",
  gradient_add: "Add colour",
  gradient_full: "A gradient has at most eight colours.",
  gradient_shape: "Shape of the gradient",
  // The two shapes of a gradient: along a line, or in circles from the middle.
  gradient_linear: "Linear",
  gradient_radial: "Radial",
  // The direction of a linear gradient, before a number of degrees.
  gradient_angle: "Angle",
  // Ready-made colours to choose from; the title of the list, then the name of each.
  gradient_templates: "Templates",
  gradient_template: "Template {number}",
  // Below a field whose text does not count.
  gradient_color_invalid: "Write a colour such as #2a7b9b or 42, 123, 155.",
  gradient_place_invalid: "Write a number from 0 to 100.",
  gradient_angle_invalid: "Write a number such as 90.",
  // The styles by their names alone. Each text above, such as style_sky, begins with the same name.
  style_name_lamplight: "Lamplight",
  style_name_rooms: "Room colours",
  style_name_sky: "Sky",
  style_name_focus: "Plain",
  style_name_theme: "Theme",
  // Settings of the own background of a style. {style} is one of the five names, such as Sky.
  background_of: "Background of “{style}”",
  // Three choices: a background for each time of day, colours for the whole day, or a picture for it.
  background_day: "Through the day",
  background_colors: "Colours",
  background_picture: "Picture",
  background_day_note: "Tap a time of day to give it a background of its own.",
  // Below a time of day: whether its background is the built-in one or the user's own.
  background_built_in: "Built in",
  background_own: "Own",
  // The four times of day, each on its own and as {time} below.
  time_morning: "Morning",
  time_day: "Day",
  time_evening: "Evening",
  time_night: "Night",
  background_no_colors: "The built-in background stays until you change the colours.",
  background_no_picture: "The built-in background stays until you choose a picture.",
  // How strongly the colour of the page lies over a picture, in percent.
  background_veil: "Veil",
  background_veil_note:
    "The colour of the page covers the picture so that text stays legible. Where text needs more, such as in dark mode, the veil gets stronger by itself.",
  // At the field for the picture: why the choice does not count, or why it is not to be seen.
  background_camera: "A camera cannot be the background. Choose a still picture.",
  background_picture_invalid: "This picture cannot be used. Choose one from Home Assistant.",
  background_picture_failed:
    "This picture cannot be loaded right now, so the built-in background shows.",
  background_no_form:
    "A picture cannot be chosen here, because Home Assistant's form is missing. You can enter one in the code of the dashboard.",
  background_preview: "Preview",
  background_preview_time: "Preview: {time}",
  // Below the two previews: the dashboard in light and in dark mode.
  mode_light: "Light",
  mode_dark: "Dark",
  // Goes back to the built-in background: for the whole day, for one time of day, for all four.
  background_reset: "Back to built in",
  background_reset_time: "{time}: back to built in",
  background_reset_all: "All times back to built in",
} as const;

export type LocaleKey = keyof typeof en;

/** What every language has to say; a text has forms where the English one has them. */
export type Locale = {
  [K in LocaleKey]: (typeof en)[K] extends string ? string : PluralForms;
};
