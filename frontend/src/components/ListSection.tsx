import { Children, type ReactNode } from "react";
import classes from "./ListSection.module.css";

type ListSectionProps = {
  children: ReactNode;
  /** Rows with hairlines between them and no fill past the gutter: in sheets, the location pane and print pages. */
  bare?: boolean;
  /** Rows inside a sheet's or a section's own edges, which their fill reaches past. */
  inset?: boolean;
} & (
  | { title: string; count?: number; action?: ReactNode }
  | { title?: never; count?: never; action?: never }
);

export function ListSection(props: ListSectionProps) {
  const { title, count, action, bare, inset, children } = props;
  const edges = inset ? classes.inset : classes.open;
  const rows = bare ? classes.rows : `${classes.rows} ${edges}`;
  const empty = Children.count(children) === 0;
  if (title === undefined) {
    if (empty) return null;
    return <ul className={rows}>{children}</ul>;
  }
  // A section shown while empty is one whose action is the only way to add to it.
  return (
    <section className={classes.section}>
      <div className={bare ? `${classes.header} ${classes.ruled}` : classes.header}>
        <h2 className={classes.title}>
          {title}
          {count !== undefined && <small className={classes.count}>{count}</small>}
        </h2>
        {!empty && action}
      </div>
      <ul className={rows}>{empty ? <li className={classes.actionRow}>{action}</li> : children}</ul>
    </section>
  );
}
