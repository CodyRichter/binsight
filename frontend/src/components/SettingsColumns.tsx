import type { ReactNode } from "react";
import classes from "./SettingsColumns.module.css";

interface SettingsColumnsProps {
  first: ReactNode;
  second: ReactNode;
}

/** Settings' sections in two columns on a wide screen, one after the other on the rest. */
export function SettingsColumns({ first, second }: SettingsColumnsProps) {
  return (
    <div className={classes.columns}>
      <div className={classes.column}>{first}</div>
      <div className={classes.column}>{second}</div>
    </div>
  );
}
