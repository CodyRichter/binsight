import type { ReactNode } from "react";
import classes from "./FoldList.module.css";

/** Names that unfold in place to what can be done to each: accounts and MCP credentials. */
export function FoldList({ children }: { children: ReactNode }) {
  return <ul className={classes.list}>{children}</ul>;
}
