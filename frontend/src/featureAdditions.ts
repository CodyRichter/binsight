import type { FrameAdditions } from "@/components/frameAdditions";
import type { SettingStates } from "@/components/settingsPages";
import { useMcpCredentials, useOtherAccounts } from "@/features/auth";
import { useLastBackupDay } from "@/features/backups";
import { usePrinterTrouble } from "@/features/labels";
import { AddSheet, LocationPane, MoveQuestion, useKnownLocation } from "@/features/locations";
import { useNeedsDetailsCount, ViewsPane } from "@/features/views";

function useSettingStates(): SettingStates {
  return {
    people: useOtherAccounts(true).data?.length,
    agents: useMcpCredentials(true).data?.length,
    backups: useLastBackupDay(),
    "label-printer": usePrinterTrouble(),
  };
}

/** What the features add to the frame, which cannot reach them itself. */
export const featureAdditions: FrameAdditions = {
  AddSheet,
  MoveQuestion,
  LocationPane,
  ViewsPane,
  useNeedsDetailsCount,
  useSettingStates,
  useKnownLocation,
};
