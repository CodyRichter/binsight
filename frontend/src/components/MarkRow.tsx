import { IconChevronRight } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Mark } from "./Mark";
import classes from "./MarkList.module.css";

interface MarkRowProps {
  /** A letter or an icon standing for it. */
  mark: ReactNode;
  name: string;
  detail: string;
  /** Opens a sheet of what can be done to it; without one the row is not a button. */
  onOpen?: () => void;
  /** Its one control, after its words, when the row is not a button. */
  children?: ReactNode;
}

/** One name in a mark list, with how it is now under it. */
export function MarkRow({ mark, name, detail, onOpen, children }: MarkRowProps) {
  const words = (
    <>
      <Mark>{mark}</Mark>
      <span className={classes.words}>
        <span className={classes.name}>{name}</span>
        <span className={classes.detail}>{detail}</span>
      </span>
    </>
  );
  if (!onOpen) {
    return (
      <li className={classes.row}>
        {words}
        {children}
      </li>
    );
  }
  return (
    <li>
      <button type="button" aria-haspopup="dialog" className={classes.row} onClick={onOpen}>
        {words}
        <IconChevronRight aria-hidden size={18} className={classes.chevron} />
      </button>
    </li>
  );
}
