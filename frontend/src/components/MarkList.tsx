import type { ReactNode } from "react";
import classes from "./MarkList.module.css";

/** Rows of who or what has access: accounts, or MCP credentials. */
export function MarkList({ children }: { children: ReactNode }) {
  return <ul className={classes.list}>{children}</ul>;
}
