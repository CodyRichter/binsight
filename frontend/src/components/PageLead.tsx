import type { ReactNode } from "react";
import classes from "./PageLead.module.css";

interface PageLeadProps {
  header: ReactNode;
  filters?: ReactNode;
  children?: ReactNode;
}

/** The top of a page: its header, its chips, then the controls that act on what they list. */
export function PageLead({ header, filters, children }: PageLeadProps) {
  return (
    <div className={classes.lead}>
      {header}
      {filters && <div className={classes.filters}>{filters}</div>}
      {children && <div className={classes.controls}>{children}</div>}
    </div>
  );
}
