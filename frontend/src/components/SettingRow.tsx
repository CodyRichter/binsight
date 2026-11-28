import type { ReactNode } from "react";
import classes from "./SettingRow.module.css";

interface SettingRowProps {
  name: string;
  /** A short muted word beside the name, such as the account's role. */
  detail?: string;
  /** The one control at the right: a button, a chosen value, or plain text. */
  children: ReactNode;
}

export function SettingRow({ name, detail, children }: SettingRowProps) {
  return (
    <li className={classes.row}>
      <div className={classes.text}>
        <span className={classes.name}>{name}</span>
        {detail && <span className={classes.detail}>{detail}</span>}
      </div>
      <div className={typeof children === "string" ? classes.plain : classes.control}>
        {children}
      </div>
    </li>
  );
}
