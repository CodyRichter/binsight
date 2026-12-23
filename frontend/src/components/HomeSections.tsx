import type { ReactNode } from "react";
import classes from "./HomeSections.module.css";

/** The home page under its header: what is out, then each room and each other site. */
export function HomeSections({ children }: { children: ReactNode }) {
  return <div className={classes.home}>{children}</div>;
}
