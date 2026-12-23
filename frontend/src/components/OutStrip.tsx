import type { ReactNode } from "react";
import classes from "./OutStrip.module.css";

interface OutStripProps {
  children: ReactNode;
  /** Under the rows, a link to the rest when not all are shown. */
  rest?: ReactNode;
}

/** The home page's reminder of what is out, above the rooms. */
export function OutStrip({ children, rest }: OutStripProps) {
  return (
    <section aria-label="Out">
      <ul className={classes.rows}>{children}</ul>
      {rest}
    </section>
  );
}
