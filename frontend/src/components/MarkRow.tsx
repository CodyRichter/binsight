import { UnstyledButton } from "@mantine/core";
import { IconChevronRight } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { ButtonRow } from "./ButtonRow";
import classes from "./MarkRow.module.css";

interface MarkRowProps {
  /** The `Mark` that stands for it. */
  mark: ReactNode;
  name: string;
  detail?: string;
  /** How it is now, at the row's end, or after the detail on a phone: "Used today". */
  reason?: string;
  /** What it is set to, at the row's end at every width, with why it can't be used under it. */
  value?: { word: string; state?: string };
  /** Opens a sheet of what can be done to it, from anywhere on the row. */
  onOpen?: () => void;
  /** Its one button, when the row itself opens nothing. */
  children?: ReactNode;
}

/** One person, agent, device or other named thing in Settings, in a list section. */
export function MarkRow(props: MarkRowProps) {
  const { mark, name, detail, reason, value, onOpen, children } = props;
  return (
    <li className={classes.row} data-opens={onOpen ? true : undefined}>
      {mark}
      <div className={classes.words}>
        {onOpen ? (
          <UnstyledButton aria-haspopup="dialog" className={classes.name} onClick={onOpen}>
            {name}
          </UnstyledButton>
        ) : (
          <span className={classes.name}>{name}</span>
        )}
        {detail && <span className={classes.detail}>{detail}</span>}
        {reason && <span className={classes.reason}>{reason}</span>}
      </div>
      {value && (
        <div className={classes.value}>
          <span>{value.word}</span>
          {value.state && <span className={classes.detail}>{value.state}</span>}
        </div>
      )}
      {onOpen && <IconChevronRight aria-hidden size={18} className={classes.chevron} />}
      {children && <ButtonRow slim>{children}</ButtonRow>}
    </li>
  );
}
