import type { ReactNode, Ref } from "react";
import classes from "./LabelSheet.module.css";

interface LabelSheetProps {
  /** Above the labels on screen, and left off the paper. */
  header: ReactNode;
  ref?: Ref<HTMLUListElement>;
  children: ReactNode;
}

/** Labels to pick from on screen; the picked ones print at their real size, to cut apart. */
export function LabelSheet({ header, ref, children }: LabelSheetProps) {
  return (
    <div className={classes.sheet}>
      <div className={classes.header}>{header}</div>
      <ul ref={ref} className={classes.labels}>
        {children}
      </ul>
    </div>
  );
}
