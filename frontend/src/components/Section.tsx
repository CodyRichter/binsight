import type { ReactNode } from "react";
import classes from "./Section.module.css";

interface SectionProps {
  title: string;
  /** Beside the title in muted text: "2 items". */
  count?: string;
  /** Controls for the whole section, beside its title. */
  controls?: ReactNode;
  children: ReactNode;
}

/** A named part of a page that holds something other than rows. */
export function Section({ title, count, controls, children }: SectionProps) {
  return (
    <section className={classes.section}>
      <div className={classes.header}>
        <h2 className={classes.title}>{title}</h2>
        {count && <span className={classes.count}>{count}</span>}
        {controls}
      </div>
      {children}
    </section>
  );
}
