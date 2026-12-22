import type { ReactNode } from "react";
import classes from "./Facts.module.css";

interface FactProps {
  name: string;
  /** A long value takes the whole line. */
  wide?: boolean;
  children: ReactNode;
}

/** One value under its name. */
export function Fact({ name, wide, children }: FactProps) {
  return (
    <div className={classes.fact} data-wide={wide || undefined}>
      <dt className={classes.name}>{name}</dt>
      <dd className={classes.value}>{children}</dd>
    </div>
  );
}
