import { useState, type ReactNode } from "react";
import classes from "./TreeBranch.module.css";

interface TreeBranchProps {
  open: boolean;
  /** Opens and closes over a moment, for a branch whose chevron was pressed. */
  animated: boolean;
  children: ReactNode;
}

/** What is listed under a tree's row, which keeps its rows while it closes over them. */
export function TreeBranch({ open, animated, children }: TreeBranchProps) {
  const [shown, setShown] = useState(children);
  if (open && shown !== children) setShown(children);
  return (
    <div
      className={classes.branch}
      data-open={open || undefined}
      data-animated={animated || undefined}
      inert={!open}
    >
      <ul className={classes.inside}>{shown}</ul>
    </div>
  );
}
