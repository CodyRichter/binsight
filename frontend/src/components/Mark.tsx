import type { ReactNode } from "react";
import classes from "./Mark.module.css";

interface MarkProps {
  /** A person's first letter, or an icon. */
  children: ReactNode;
  large?: boolean;
}

/** Stands for someone or something with no photo, beside its name. */
export function Mark({ children, large }: MarkProps) {
  return (
    <span aria-hidden className={classes.mark} data-large={large || undefined}>
      {children}
    </span>
  );
}
