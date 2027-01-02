import type { Icon } from "@tabler/icons-react";
import { Link } from "react-router";
import { CountBadge } from "./CountBadge";
import classes from "./ViewRow.module.css";

interface ViewRowProps {
  name: string;
  icon: Icon;
  count: number;
  to: string;
  /** Its items wait for something to be done, so their count is the red one. */
  waiting?: boolean;
  /** The one whose list is showing. */
  current: boolean;
}

/** A view or a category in the Views pane, with how many items it lists. */
export function ViewRow(props: ViewRowProps) {
  const { name, icon: RowIcon, count, waiting, to, current } = props;
  return (
    <li className={classes.row} data-current={current || undefined}>
      <RowIcon aria-hidden size={20} className={classes.icon} />
      <Link
        className={classes.name}
        to={to}
        data-empty={count === 0 || undefined}
        aria-current={current ? "page" : undefined}
      >
        {name}
      </Link>
      {waiting && count > 0 ? (
        <CountBadge count={count} />
      ) : (
        <span className={classes.count}>{count}</span>
      )}
    </li>
  );
}
