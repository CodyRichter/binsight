import type { ReactNode } from "react";
import classes from "./Facts.module.css";

interface FactsProps {
  /** One to a line, each value beside its name, for a narrow column. */
  rows?: boolean;
  children: ReactNode;
}

/** Short named values, two to a line. */
export function Facts({ rows, children }: FactsProps) {
  return (
    <dl className={classes.facts} data-rows={rows || undefined}>
      {children}
    </dl>
  );
}
