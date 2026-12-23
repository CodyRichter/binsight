import type { ReactNode } from "react";
import classes from "./TileGrid.module.css";

interface TileGridProps {
  /** The home page's tiles, a little larger and wider. */
  large?: boolean;
  children: ReactNode;
}

/** Photo tiles in as many columns as fit, two on a phone. */
export function TileGrid({ large, children }: TileGridProps) {
  return (
    <ul className={classes.grid} data-large={large || undefined}>
      {children}
    </ul>
  );
}
