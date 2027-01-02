import classes from "./CountBadge.module.css";

/** How many things wait to be done, in red. */
export function CountBadge({ count }: { count: number }) {
  return <span className={classes.badge}>{count > 99 ? "99+" : count}</span>;
}
