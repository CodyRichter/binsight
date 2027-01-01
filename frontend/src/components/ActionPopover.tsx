import { Popover } from "@mantine/core";
import { useEffect, useId, useRef, type FormEvent, type ReactElement, type ReactNode } from "react";
import { PickRows } from "./PickRows";
import { useTouch } from "./useTouch";
import classes from "./ActionPopover.module.css";

interface ActionPopoverProps {
  /** Names the panel for a screen reader: the button's own word. */
  label: string;
  /** Shows the name above the fields, for a panel a menu's row opened. */
  titled?: boolean;
  /** The button it opens under, which says whether it is open and closes it again. */
  target: ReactElement;
  /** The target holds a menu, and one of its rows opened this. */
  fromMenu?: boolean;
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
  const target = useRef<HTMLElement>(null);
  const panel = useRef<HTMLFormElement>(null);
  const wasOpened = useRef(false);
  useEffect(() => {
    const focused = document.activeElement;
    // A tap on something else keeps its focus; only focus left inside the panel comes back.
    const left = focused === document.body || panel.current?.contains(focused);
    if (wasOpened.current && !opened && left) {
      (target.current?.querySelector("button") ?? target.current)?.focus();
    }
    wasOpened.current = opened;
  }, [opened]);
  return { target, panel };
}

const buttonState = (opened: boolean, panelId: string) =>
  ({
    "aria-haspopup": "dialog",
    "aria-expanded": opened,
    "aria-controls": opened ? panelId : undefined,
  }) as const;

// Enter in a form with nothing to send would otherwise load the page again.
const sendNothing = (event: FormEvent) => event.preventDefault();

/** What a button asks before it acts, under that button; Escape or a tap elsewhere closes it. */
export function ActionPopover(props: ActionPopoverProps) {
  const { label, titled, target, fromMenu, opened, onClose, rows, buttons, children } = props;
  const refs = useFocusBack(opened);
  const panelId = useId();
  const touch = useTouch();
  // On a touch screen the keyboard would cover the rows, so it waits for a tap on the field.
  const resting = touch && Boolean(rows);
  return (
    <Popover
      opened={opened}
      onChange={(open) => !open && onClose()}
      position="bottom-start"
      width="var(--panel-width)"
      middlewares={{ flip: { padding: 16 }, shift: { padding: 16 } }}
      trapFocus
      // A phone's keyboard can push the button off screen while its question is being answered.
      hideDetached={false}
      // It would name the panel by its button, whose word can be shorter than the question.
      withRoles={false}
      shadow="md"
      radius="photo"
      classNames={{ dropdown: classes.panel }}
    >
      <Popover.Target
        ref={refs.target}
        {...(!fromMenu && buttonState(opened, panelId))}
        {...(opened && { onClick: onClose })}
      >
        {fromMenu ? <span className={classes.menu}>{target}</span> : target}
      </Popover.Target>
      <Popover.Dropdown id={panelId} role="dialog" aria-label={label}>
        <form
          ref={refs.panel}
          className={classes.form}
          onSubmit={props.onSubmit ?? sendNothing}
          // The panel takes taps while it fades out; a double tap must not answer twice.
          inert={!opened}
          tabIndex={-1}
          data-autofocus={resting || undefined}
        >
          {titled && <p className={classes.title}>{label}</p>}
          {children}
          {rows && <PickRows className={classes.rows}>{rows}</PickRows>}
          {buttons}
        </form>
      </Popover.Dropdown>
    </Popover>
  );
}
