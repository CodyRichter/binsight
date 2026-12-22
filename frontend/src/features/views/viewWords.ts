import {
  IconArchive,
  IconArrowsMove,
  IconCopy,
  IconPackageExport,
  IconShieldCheck,
  IconSquarePlus,
  IconZoomQuestion,
  type Icon,
} from "@tabler/icons-react";
import type { ViewName } from "./useViews";

export const viewIcons: Record<ViewName, Icon> = {
  out: IconPackageExport,
  missing: IconZoomQuestion,
  "warranty-ending": IconShieldCheck,
  "recently-added": IconSquarePlus,
  "recently-moved": IconArrowsMove,
  "possible-duplicates": IconCopy,
  archive: IconArchive,
};

export const viewEmptyStatements: Record<ViewName, string> = {
  out: "Nothing is out",
  missing: "Nothing is missing",
  "warranty-ending": "No warranties end in the next 30 days",
  "recently-added": "Nothing added in the last 30 days",
  "recently-moved": "Nothing moved in the last 30 days",
  "possible-duplicates": "No possible duplicates",
  archive: "The archive is empty",
};
