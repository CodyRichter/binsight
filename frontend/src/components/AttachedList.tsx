import type { ReactNode } from "react";
import classes from "./Attached.module.css";

/** An item's attachments side by side. */
export function AttachedList({ children }: { children: ReactNode }) {
  return <ul className={classes.list}>{children}</ul>;
}
