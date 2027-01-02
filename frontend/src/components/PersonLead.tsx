import type { ReactNode } from "react";
import classes from "./PersonLead.module.css";

interface PersonLeadProps {
  photo: ReactNode;
  /** A `FieldRow` for each thing known of them. */
  children: ReactNode;
}

/** Who the page is about: their picture, and each thing known of them under its name. */
export function PersonLead({ photo, children }: PersonLeadProps) {
  return (
    <div className={classes.lead}>
      {photo}
      <dl className={classes.fields}>{children}</dl>
    </div>
  );
}
