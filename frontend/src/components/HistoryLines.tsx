import { UnstyledButton } from "@mantine/core";
import { IconChevronDown } from "@tabler/icons-react";
import { useState, type ReactNode } from "react";
import { timeAgo } from "./timeAgo";
import classes from "./HistoryLines.module.css";

export interface HistoryLine {
  id: string;
  happened: string;
  at: Date;
  /** Who made the change, as it reads after the time: "You", "AI Agent" or a username. */
  by: string;
  /** The small `Mark` that stands for them. */
  mark: ReactNode;
}

function words({ happened, at, by, mark }: HistoryLine): ReactNode {
  return (
    <>
      {mark}
      <span>
        {happened}
        <span className={classes.when}>
          {timeAgo(at)} · {by}
        </span>
      </span>
    </>
  );
}

/** What happened to a thing, the newest first: the latest and how it began, until it is opened. */
export function HistoryLines({ lines }: { lines: HistoryLine[] }) {
  const [open, setOpen] = useState(false);
  const [latest, ...older] = lines;
  if (!latest) return null;
  return (
    <section aria-label="History">
      <ul className={classes.lines}>
        <li className={classes.line}>
          {older.length < 2 ? (
            words(latest)
          ) : (
            <UnstyledButton
              className={classes.latest}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {words(latest)}
              <IconChevronDown aria-hidden size={16} />
            </UnstyledButton>
          )}
        </li>
        {(open ? older : older.slice(-1)).map((line) => (
          <li key={line.id} className={classes.line}>
            {words(line)}
          </li>
        ))}
      </ul>
    </section>
  );
}
