import type { ReactNode } from "react";
import classes from "./ButtonRow.module.css";

interface ButtonRowProps {
  /** Smaller buttons, for one part of a page rather than the whole of it. */
  slim?: boolean;
  /** Every button in it is quiet, so their words start at the text's edge. */
  quiet?: boolean;
  children: ReactNode;
}

/** Buttons side by side under the thing they act on. */
export function ButtonRow({ slim, quiet, children }: ButtonRowProps) {
  return (
    <div
      className={classes.row}
      data-slim={slim || quiet || undefined}
      data-quiet={quiet || undefined}
    >
      {children}
    </div>
  );
}
