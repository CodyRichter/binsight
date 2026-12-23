import type { ReactNode } from "react";
import classes from "./RecordColumns.module.css";

interface RecordColumnsProps {
  /** Left out when there is nothing to picture; the facts then take the whole width. */
  picture?: ReactNode;
  facts: ReactNode;
}

/** A record under its header: its photo beside what is known of it, or above it on a phone. */
export function RecordColumns({ picture, facts }: RecordColumnsProps) {
  return (
    <div className={classes.record}>
      <div className={classes.columns} data-pictured={Boolean(picture) || undefined}>
        {picture && <div className={classes.column}>{picture}</div>}
        <div className={`${classes.column} ${classes.facts}`}>{facts}</div>
      </div>
    </div>
  );
}
