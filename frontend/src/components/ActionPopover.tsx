import { Popover } from "@mantine/core";
import type { FormEvent, ReactNode } from "react";
import classes from "./ActionPopover.module.css";

interface ActionPopoverProps {
  /** Names the panel for a screen reader: the button's own word. */
  label: string;
  /** The button it opens under. */
  target: ReactNode;
  opened: boolean;
  onClose: () => void;
  /** Under the form, picked from by tapping. */
  rows?: ReactNode;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
}

function form({ onSubmit, children }: ActionPopoverProps): ReactNode {
  if (!onSubmit) return <div className={classes.form}>{children}</div>;
  return (
    <form className={classes.form} onSubmit={onSubmit}>
      {children}
    </form>
  );
}

/** What a button asks before it acts, under that button; Escape or a tap elsewhere closes it. */
export function ActionPopover(props: ActionPopoverProps) {
  const { label, target, opened, onClose, rows } = props;
  return (
    <Popover
      opened={opened}
      onChange={(open) => !open && onClose()}
      position="bottom-start"
      trapFocus
      returnFocus
      withRoles={false}
      shadow="md"
      radius="photo"
      classNames={{ dropdown: classes.panel }}
    >
      <Popover.Target>
        <span className={classes.target}>{target}</span>
      </Popover.Target>
      <Popover.Dropdown role="dialog" aria-label={label}>
        {form(props)}
        {rows && <ul className={classes.rows}>{rows}</ul>}
      </Popover.Dropdown>
    </Popover>
  );
}
