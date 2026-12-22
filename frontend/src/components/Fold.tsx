import { IconChevronDown } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Mark } from "./Mark";
import classes from "./FoldList.module.css";

interface FoldProps {
  /** A letter or an icon standing for it. */
  mark: ReactNode;
  name: string;
  detail: string;
  children: ReactNode;
}

/** One name in a fold list; tapping it shows what can be done to it, under it. */
export function Fold({ mark, name, detail, children }: FoldProps) {
  return (
    <li>
      <details className={classes.fold}>
        <summary className={classes.summary}>
          <Mark>{mark}</Mark>
          <span className={classes.words}>
            <span className={classes.name}>{name}</span>
            <span className={classes.detail}>{detail}</span>
          </span>
          <IconChevronDown aria-hidden size={18} className={classes.chevron} />
        </summary>
        <div className={classes.inside}>{children}</div>
      </details>
    </li>
  );
}
