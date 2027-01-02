import { Children, type ReactNode } from "react";
import classes from "./ListSection.module.css";

type ListSectionProps = {
  children: ReactNode;
  /** Rows with hairlines between them and no fill past the gutter: in sheets, the location pane and print pages. */
  bare?: boolean;
  /** Rows inside a sheet's or a section's own edges, which their fill reaches past. */
  inset?: boolean;
  /** Rows in two columns where each has room. */
  columns?: boolean;
} & (
  | {
      title: string;
      count?: number;
      action?: ReactNode;
      /** What adds one more to it, under its rows. */
      adding?: ReactNode;
    }
  | { title?: never; count?: never; action?: never; adding?: never }
);

export function ListSection(props: ListSectionProps) {
  const { title, count, action, adding, bare, inset, columns, children } = props;
  const edges = inset ? classes.inset : classes.open;
  const rows = bare ? classes.rows : `${classes.rows} ${edges}`;
  if (title === undefined) {
    if (Children.count(children) === 0) return null;
    return (
      <ul className={rows} data-columns={columns || undefined}>
        {children}
      </ul>
    );
  }
  return (
    <section className={classes.section}>
      <div className={bare ? `${classes.header} ${classes.ruled}` : classes.header}>
        <h2 className={classes.title}>
          {title}
          {count !== undefined && <small className={classes.count}>{count}</small>}
        </h2>
        {action}
      </div>
      <ul className={rows} data-columns={columns || undefined}>
        {children}
      </ul>
      {adding && <div className={classes.adding}>{adding}</div>}
    </section>
  );
}
