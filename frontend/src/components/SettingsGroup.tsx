import { useId, type ReactNode } from "react";
import classes from "./SettingsGroup.module.css";

/** Sections of Settings that manage one thing, under a small label. */
export function SettingsGroup({ label, children }: { label: string; children: ReactNode }) {
  const labelId = useId();
  return (
    <section className={classes.group} aria-labelledby={labelId}>
      <p id={labelId} className={classes.label}>
        {label}
      </p>
      {children}
    </section>
  );
}
