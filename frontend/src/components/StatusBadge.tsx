import classes from "./StatusBadge.module.css";

export type Status = "in_place" | "out" | "missing" | "sold" | "given_away" | "thrown_away";

interface StatusBadgeProps {
  status: Status;
  /** Who has it, while it is out. */
  outWith?: string;
  /** How many things in a location have it: "2 out". */
  count?: number;
}

const archivedWords = { sold: "Sold", given_away: "Given away", thrown_away: "Thrown away" };

function statusLook(status: Exclude<Status, "in_place">, outWith?: string) {
  if (status === "out") {
    return { tone: "out", words: outWith ? `Out with ${outWith}` : "Out" };
  }
  if (status === "missing") return { tone: "danger", words: "Missing" };
  return { tone: "archived", words: archivedWords[status] };
}

/** The status in words and its color; in its place shows nothing. */
export function StatusBadge({ status, outWith, count }: StatusBadgeProps) {
  if (status === "in_place") return null;
  const { tone, words } = statusLook(status, outWith);
  return (
    <span className={classes.status} data-tone={tone}>
      {count ? `${count} ${words.toLowerCase()}` : words}
    </span>
  );
}
