import type { ReactNode } from "react";
import { Link } from "react-router";
import { CountBadge } from "./CountBadge";
import classes from "./ViewRow.module.css";

interface ViewRowProps {
  name: string;
  /** Its icon, or the picture of a person. */
  mark: ReactNode;
  /** How many items it lists, or how it is now in a word or two. */
  state?: number | string;
  to: string;
  /** Its items wait for something to be done, so their count is the red one. */
  waiting?: boolean;
  /** The one whose list is showing. */
  current: boolean;
}

/** A page beside which its pane stands: a view, a category or a part of Settings. */
export function ViewRow(props: ViewRowProps) {
  const { name, mark, state, waiting, to, current } = props;
  return (
    <li className={classes.row} data-current={current || undefined}>
      <span aria-hidden className={classes.mark}>
        {mark}
      </span>
      <Link
        className={classes.name}
        to={to}
        data-empty={state === 0 || undefined}
        aria-current={current ? "page" : undefined}
      >
        {name}
      </Link>
      {waiting && typeof state === "number" && state > 0 ? (
        <CountBadge count={state} />
      ) : (
        <span className={classes.state}>{state}</span>
      )}
    </li>
  );
}
