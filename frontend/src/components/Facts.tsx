import type { ReactNode } from "react";
import classes from "./Facts.module.css";

/** Short named values, two to a line. */
export function Facts({ children }: { children: ReactNode }) {
  return <dl className={classes.facts}>{children}</dl>;
}
