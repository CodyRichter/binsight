import { IconCash, IconGift, IconTrashX, IconZoomQuestion, type Icon } from "@tabler/icons-react";
import type { NewStatus } from "./newStatus";

/** The statuses a More menu offers: missing, then those that retire an item to the archive. */
export const statusChoices: { status: NewStatus["status"]; words: string; Icon: Icon }[] = [
  { status: "missing", words: "Mark missing", Icon: IconZoomQuestion },
  { status: "sold", words: "Sold", Icon: IconCash },
  { status: "given_away", words: "Given away", Icon: IconGift },
  { status: "thrown_away", words: "Thrown away", Icon: IconTrashX },
];
