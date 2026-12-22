import type { ReactNode } from "react";
import classes from "./SettingState.module.css";

interface SettingStateProps {
  /** What it looks like: a mark, the calendar of backups, a label. */
  picture?: ReactNode;
  /** The picture is a person's mark, which stays beside the words on a phone. */
  person?: boolean;
  /** How it is now, in a few words. */
  state?: string;
  details?: string[];
  /** What can be done to it. */
  children?: ReactNode;
}

/** One part of Settings: a picture of it, how it is now, and what can be done to it. */
export function SettingState(props: SettingStateProps) {
  const { picture, person, state, details = [], children } = props;
  return (
    <div className={classes.setting} data-person={person || undefined}>
      {picture}
      <div>
        {state && <p className={classes.state}>{state}</p>}
        {details.map((detail) => (
          <p key={detail} className={classes.detail}>
            {detail}
          </p>
        ))}
        {children && <div className={classes.controls}>{children}</div>}
      </div>
    </div>
  );
}
