import { IconArchive, IconPackageExport, IconZoomQuestion } from "@tabler/icons-react";
import classes from "./StatusBadge.module.css";

export type Status = "in_place" | "out" | "missing" | "sold" | "given_away" | "thrown_away";

interface StatusBadgeProps {
  status: Status;
  /** Who has it, while it is out. */
  outWith?: string;
}

const archivedWords = { sold: "Sold", given_away: "Given away", thrown_away: "Thrown away" };

function badgeLook(status: Exclude<Status, "in_place">, outWith?: string) {
  if (status === "out") {
    return { tone: "out", Icon: IconPackageExport, words: outWith ? `Out with ${outWith}` : "Out" };
  }
  if (status === "missing") return { tone: "danger", Icon: IconZoomQuestion, words: "Missing" };
  return { tone: "archived", Icon: IconArchive, words: archivedWords[status] };
}

export function StatusBadge({ status, outWith }: StatusBadgeProps) {
  if (status === "in_place") return null;
  const { tone, Icon, words } = badgeLook(status, outWith);
  return (
    <span className={classes.badge} data-tone={tone}>
      <Icon aria-hidden size={16} />
      {words}
    </span>
  );
}
