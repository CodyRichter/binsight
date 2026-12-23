import type { ReactNode } from "react";
import classes from "./ContentsColumns.module.css";

interface ContentsColumnsProps {
  /** Where the location is; left out for a site. */
  home?: ReactNode;
  inside: ReactNode;
  photo?: ReactNode;
  details?: ReactNode;
}

/** A location under its header: what it holds, beside what it looks like and what is known of it. */
export function ContentsColumns({ home, inside, photo, details }: ContentsColumnsProps) {
  return (
    <div className={classes.contents}>
      <div className={classes.columns}>
        {home && <div className={`${classes.beside} ${classes.home}`}>{home}</div>}
        <div className={classes.inside}>{inside}</div>
        {photo && <div className={`${classes.beside} ${classes.photo}`}>{photo}</div>}
        {details && <div className={`${classes.beside} ${classes.details}`}>{details}</div>}
      </div>
    </div>
  );
}
