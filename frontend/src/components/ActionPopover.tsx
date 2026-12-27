import { Popover } from "@mantine/core";
import { useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { useTouch } from "./useTouch";
import classes from "./ActionPopover.module.css";

interface ActionPopoverProps {
  /** Names the panel for a screen reader: the button's own word. */
  label: string;
  /** Shows the name above the fields, for a panel a menu's row opened. */
  titled?: boolean;
  /** The button it opens under. */
  target: ReactNode;
  opened: boolean;
  onClose: () => void;
  /** Under the field, picked from by tapping. */
  rows?: ReactNode;
  /** Last, in one line. */
  buttons?: ReactNode;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  children?: ReactNode;
}

function useFocusBack(opened: boolean) {
  const target = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLFormElement>(null);
  const wasOpened = useRef(false);
  useEffect(() => {
    const focused = document.activeElement;
    // A tap on something else keeps its focus; only focus left inside the panel comes back.
    const left = focused === document.body || panel.current?.contains(focused);
    if (wasOpened.current && !opened && left) target.current?.querySelector("button")?.focus();
    wasOpened.current = opened;
  }, [opened]);
  return { target, panel };
}

/** What a button asks before it acts, under that button; Escape or a tap elsewhere closes it. */
export function ActionPopover(props: ActionPopoverProps) {
  const { label, titled, target, opened, onClose, rows, buttons, onSubmit, children } = props;
  const refs = useFocusBack(opened);
  const touch = useTouch();
  // On a touch screen the keyboard would cover the rows, so it waits for a tap on the field.
  const resting = touch && Boolean(rows);
  return (
    <Popover
      opened={opened}
      onChange={(open) => !open && onClose()}
      position="bottom-start"
      middlewares={{ flip: { padding: 16 }, shift: { padding: 16 } }}
      trapFocus
      // A phone's keyboard can push the button off screen while its question is being answered.
      hideDetached={false}
      withRoles={false}
      shadow="md"
      radius="photo"
      classNames={{ dropdown: classes.panel }}
    >
      <Popover.Target>
        <span ref={refs.target} className={classes.target}>
          {target}
        </span>
      </Popover.Target>
      <Popover.Dropdown role="dialog" aria-label={label}>
        <form
          ref={refs.panel}
          className={classes.form}
          onSubmit={onSubmit}
          // The panel takes taps while it fades out; a double tap must not answer twice.
          inert={!opened}
          tabIndex={-1}
          data-autofocus={resting || undefined}
        >
          {titled && <p className={classes.title}>{label}</p>}
          {children}
          {rows && <ul className={classes.rows}>{rows}</ul>}
          {buttons}
        </form>
      </Popover.Dropdown>
    </Popover>
  );
}
