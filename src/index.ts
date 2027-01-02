import { ActiveCard } from "./cards/active-card";
import { ActivityCard } from "./cards/activity-card";
import { ActivityPageCard } from "./cards/activity-page-card";
import { ApplianceCard } from "./cards/appliance-card";
import { CardEditor } from "./cards/editor/card-editor";
import { DevicesCard } from "./cards/devices-card";
import { EnergyPageCard } from "./cards/energy-page-card";
import { EntityCard } from "./cards/entity-card";
import { FieldCard } from "./cards/field-card";
import { FieldPageCard } from "./cards/field-page-card";
import { FoundCard } from "./cards/found-card";
import { FoundLinkCard } from "./cards/found-link-card";
import { HeaderCard } from "./cards/header-card";
import { HeadingCard } from "./cards/heading-card";
import { HintsCard } from "./cards/hints-card";
import { HouseholdCard } from "./cards/household-card";
import { MomentCard } from "./cards/moment-card";
import { NavigationCard } from "./cards/navigation-card";
import { registerCards } from "./cards/picker";
import { RoomCard } from "./cards/room-card";
import { SecurityCard } from "./cards/security-card";
import { SuggestionsCard } from "./cards/suggestions-card";
import { TodayCard } from "./cards/today-card";
import { TodayPageCard } from "./cards/today-page-card";
import { TopicCard } from "./cards/topic-card";
import { UnassignedCard } from "./cards/unassigned-card";
import { UnassignedNoteCard } from "./cards/unassigned-note-card";
import { FullHouseDial } from "./components/dial";
import { BackgroundPreview } from "./components/background-preview";
import { GradientEditor } from "./components/gradient-editor";
import { HintChip } from "./components/hint-chip";
import { MomentContentView } from "./components/moment-content";
import { MonthGrid } from "./components/month-grid";
import { FullHouseSlider } from "./components/slider";
import { FullHouseSwitch } from "./components/switch";
import { guardTaps } from "./components/tap-guard";
import { t } from "./core/i18n";
import { installTokens } from "./core/tokens";
import { EmbeddedCard } from "./popup/embedded-card";
import { skipLeftoverEntries } from "./popup/back-button";
import { CONTROL_ELEMENTS } from "./popup/controls";
import { CardsEditor } from "./popup/editor/cards-editor";
import { PopupEditor } from "./popup/editor/popup-editor";
import { SectionEditor } from "./popup/editor/section-editor";
import { HintList } from "./popup/hint-list";
import { ReadingList } from "./popup/reading-list";
import { FullHousePopup } from "./popup/popup";
import { BackgroundSettings } from "./strategy/background-settings";
import { FullHouseStrategy } from "./strategy/dashboard";
import { MomentSettings } from "./strategy/moment-settings";
import { SettingsDialog } from "./strategy/settings-dialog";
import { SettingsEditor } from "./strategy/settings-editor";

interface CustomStrategy {
  type: string;
  strategyType: "dashboard";
  name: string;
  description: string;
  documentationURL?: string;
}

declare global {
  interface Window {
    customStrategies?: CustomStrategy[];
  }
}

const ELEMENTS: Record<string, CustomElementConstructor> = {
  "fh-slider": FullHouseSlider,
  "fh-switch": FullHouseSwitch,
  "fh-dial": FullHouseDial,
  "fh-hint-chip": HintChip,
  "fh-moment-content": MomentContentView,
  "fh-gradient-editor": GradientEditor,
  "fh-background-preview": BackgroundPreview,
  "fh-month-grid": MonthGrid,
  ...CONTROL_ELEMENTS,
  "fh-popup-editor": PopupEditor,
  "fh-section-editor": SectionEditor,
  "fh-cards-editor": CardsEditor,
  "fh-settings-editor": SettingsEditor,
  "fh-moment-settings": MomentSettings,
  "fh-background-settings": BackgroundSettings,
  "fh-settings-dialog": SettingsDialog,
  "fh-card-editor": CardEditor,
  "fh-embedded-card": EmbeddedCard,
  "fh-hint-list": HintList,
  "fh-reading-list": ReadingList,
  "fh-popup": FullHousePopup,
  "fh-entity-card": EntityCard,
  "fh-room-card": RoomCard,
  "fh-header-card": HeaderCard,
  "fh-heading-card": HeadingCard,
  "fh-devices-card": DevicesCard,
  "fh-navigation-card": NavigationCard,
  "fh-active-card": ActiveCard,
  "fh-hints-card": HintsCard,
  "fh-moment-card": MomentCard,
  "fh-appliance-card": ApplianceCard,
  "fh-today-card": TodayCard,
  "fh-today-page-card": TodayPageCard,
  "fh-topic-card": TopicCard,
  "fh-field-card": FieldCard,
  "fh-field-page-card": FieldPageCard,
  "fh-energy-page-card": EnergyPageCard,
  "fh-activity-card": ActivityCard,
  "fh-activity-page-card": ActivityPageCard,
  "fh-unassigned-card": UnassignedCard,
  "fh-unassigned-note-card": UnassignedNoteCard,
  "fh-household-card": HouseholdCard,
  "fh-security-card": SecurityCard,
  "fh-found-card": FoundCard,
  "fh-found-link-card": FoundLinkCard,
  "fh-suggestions-card": SuggestionsCard,
  "ll-strategy-dashboard-full-house": FullHouseStrategy,
};

/** Registers everything once, also when the file is loaded twice. */
export function register(): void {
  installTokens();
  // Only the copy whose popup is used knows whether one is open.
  if (!customElements.get("fh-popup")) {
    skipLeftoverEntries();
    guardTaps();
  }
  for (const [tag, constructor] of Object.entries(ELEMENTS)) {
    if (!customElements.get(tag)) customElements.define(tag, constructor);
  }
  registerCards();
  window.customStrategies = window.customStrategies ?? [];
  if (window.customStrategies.some((strategy) => strategy.type === "full-house")) return;
  window.customStrategies.push({
    type: "full-house",
    strategyType: "dashboard",
    name: "Full House Dashboard",
    documentationURL: "https://github.com/JtheGunner/ha-full-house-dashboard",
    /** Read when the list is shown; `hass` is not known here, but the page has the language. */
    get description() {
      return t({ language: document.documentElement.lang }, "strategy_description");
    },
  });
}

register();
