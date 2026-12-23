import { IconChevronDown } from "@tabler/icons-react";
import { useState, type ReactNode } from "react";
import { timeAgo } from "./timeAgo";
import classes from "./HistoryLines.module.css";

export interface HistoryLine {
  id: string;
  happened: string;
  at: Date;
  /** Who made the change, as it reads after the time: "You", "Claude" or a username. */
  by: string;
}

function words({ happened, at, by }: HistoryLine): ReactNode {
  return (
    <span>
      {happened}
      <span className={classes.when}>
        {timeAgo(at)} · {by}
      </span>
    </span>
  );
}

/** What happened to a thing, the newest first: one line until it is opened. */
export function HistoryLines({ lines }: { lines: HistoryLine[] }) {
  const [open, setOpen] = useState(false);
  const [latest, ...older] = lines;
  if (!latest) return null;
  return (
    <section aria-label="History">
      <ul className={classes.lines}>
        <li className={classes.line}>
          {older.length === 0 ? (
            words(latest)
          ) : (
            <button
              type="button"
              className={classes.latest}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {words(latest)}
              <IconChevronDown aria-hidden size={16} />
            </button>
          )}
        </li>
        {open &&
          older.map((line) => (
            <li key={line.id} className={classes.line}>
              {words(line)}
            </li>
          ))}
      </ul>
    </section>
  );
}
