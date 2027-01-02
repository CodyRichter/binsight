import type { ReactNode } from "react";
import classes from "./PageFoot.module.css";

/** The one button a page ends on, across its width. */
export function PageFoot({ children }: { children: ReactNode }) {
  return <div className={classes.foot}>{children}</div>;
}
