import { createContext, type ComponentType, type ReactElement } from "react";
import type { components } from "@/types/api.generated";
import type { SettingStates } from "./settingsPages";

type Location = components["schemas"]["Location"];

export interface AddSheetProps {
  opened: boolean;
  onClose: () => void;
  /** The location whose page is showing, where adding starts; none when left out. */
  locationId?: string;
  /** The name the add bar starts with, such as a search that found nothing. */
  name?: string;
}

export interface MoveQuestionProps {
  /** The button that asks, which it opens under; without one it opens in a sheet. */
  target?: ReactElement;
  opened: boolean;
  onClose: () => void;
  /** Where the thing is now, which is left out of the choices; null for nowhere yet. */
  currentId: string | null;
  /** A location being moved: it and everything inside it are left out too. */
  movingId?: string;
  /** Its title; "Move to" when left out. */
  title?: string;
  onPick: (place: Location) => void;
}

/** What the app's features add to every frame: the sheets, the locations, and the navigation's counts. */
export interface FrameAdditions {
  AddSheet?: ComponentType<AddSheetProps>;
  MoveQuestion?: ComponentType<MoveQuestionProps>;
  /** The location tree beside a page on a wide screen, with the location given lit, or none. */
  LocationPane?: ComponentType<{ current: string | null; currentItem?: string }>;
  /** The views and categories beside one of their pages on a wide screen, with the address given lit. */
  ViewsPane?: ComponentType<{ current?: string }>;
  /** How many items need details, counted over Views. */
  useNeedsDetailsCount: () => number | undefined;
  /** What stands beside each page of Settings; asked only for an admin. */
  useSettingStates: () => SettingStates;
  /** The location with this identifier, once the home's locations are read. */
  useKnownLocation: (id: string | null) => Location | undefined;
}

// The frame lives in components, which cannot reach features, so featureAdditions.ts provides these.
export const FrameAdditionsContext = createContext<FrameAdditions>({
  useNeedsDetailsCount: () => undefined,
  useSettingStates: () => ({}),
  useKnownLocation: () => undefined,
});
