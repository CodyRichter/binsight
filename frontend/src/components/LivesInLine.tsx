import type { ReactNode } from "react";
import classes from "./LivesInLine.module.css";
import { Path, type PathSegment } from "./Path";

interface LivesInLineProps {
  /** The locations around it, the outermost first. */
  segments: PathSegment[];
  /** The outermost location's icon, 16px. */
  icon: ReactNode;
}

/** Where a location is, as one line under its name. */
export function LivesInLine({ segments, icon }: LivesInLineProps) {
  return (
    <div className={classes.line}>
      {icon}
      <Path segments={segments} linked />
    </div>
  );
}
