import type { ReactNode } from "react";
import classes from "./ContentsColumns.module.css";

interface ContentsColumnsProps {
  inside: ReactNode;
  details: ReactNode;
}

/** A location under its header: what it holds, beside what is known of it. */
export function ContentsColumns({ inside, details }: ContentsColumnsProps) {
  return (
    <div className={classes.contents}>
      <div className={classes.columns}>
        <div className={classes.column}>{inside}</div>
        <div className={classes.column}>{details}</div>
      </div>
    </div>
  );
}
