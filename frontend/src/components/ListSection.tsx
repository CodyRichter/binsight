import { Children, type ReactNode } from "react";
import classes from "./ListSection.module.css";

type ListSectionProps = {
  children: ReactNode;
  /** Rows with hairlines between them and no fill past the gutter: in sheets, the location pane and print pages. */
  bare?: boolean;
  /** One quiet action ending the rows, such as "Add detail". */
  footer?: ReactNode;
} & (
  | { title: string; count?: number; action?: ReactNode }
  | { title?: never; count?: never; action?: never }
);

export function ListSection(props: ListSectionProps) {
  const { title, count, action, bare, footer, children } = props;
  const rows = bare ? classes.rows : `${classes.rows} ${classes.open}`;
  if (title === undefined) {
    if (Children.count(children) === 0) return null;
    return <ul className={bare ? rows : `${rows} ${classes.untitled}`}>{children}</ul>;
  }
  // A section shown while empty is one whose action is the only way to add to it.
  const empty = Children.count(children) === 0;
  return (
    <section className={classes.section}>
      <div className={bare ? `${classes.header} ${classes.ruled}` : classes.header}>
        <h2 className={classes.title}>
          {title}
          {count !== undefined && <small className={classes.count}>{count}</small>}
        </h2>
        {!empty && action}
      </div>
      <ul className={rows}>
        {empty ? <li className={classes.actionRow}>{action}</li> : children}
        {footer && <li className={classes.actionRow}>{footer}</li>}
      </ul>
    </section>
  );
}
