import { UnstyledButton } from "@mantine/core";
import { IconChevronRight } from "@tabler/icons-react";
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { ButtonRow } from "./ButtonRow";
import classes from "./FieldRow.module.css";

interface FieldRowProps {
  name: string;
  /** Left out while it has none. */
  value?: string;
  /** What changes it, at the row's end; left out for what can't be changed. */
  button?: ReactNode;
  /** Opens a sheet that changes it, from anywhere on the row, where there is no button. */
  onOpen?: () => void;
  /** The field that stands where the value does while it is being changed. */
  field?: ReactNode;
  /** A form that does, in place of the button as well. */
  form?: ReactNode;
}

/** One thing known of a person: its name, its value, and the way to change it where there is one. */
export function FieldRow({ name, value, button, onOpen, field, form }: FieldRowProps) {
  const row = useRef<HTMLDivElement>(null);
  const leftByKey = useRef(false);
  const editing = Boolean(field);
  useEffect(() => {
    if (editing || !leftByKey.current) return;
    leftByKey.current = false;
    row.current?.querySelector("button")?.focus();
  }, [editing]);
  const noteKey = ({ key }: KeyboardEvent) => {
    leftByKey.current = editing && (key === "Enter" || key === "Escape");
  };
  return (
    <div
      ref={row}
      className={classes.row}
      data-opens={onOpen ? true : undefined}
      data-form={form ? true : undefined}
      onKeyDownCapture={noteKey}
    >
      <dt className={classes.name}>
        {onOpen ? (
          <UnstyledButton aria-haspopup="dialog" className={classes.opener} onClick={onOpen}>
            {name}
          </UnstyledButton>
        ) : (
          name
        )}
      </dt>
      <dd className={classes.value} data-unset={value === undefined || undefined}>
        {form || field || (value ?? "Not set")}
      </dd>
      {button && (
        <dd className={classes.button}>
          <ButtonRow slim>{button}</ButtonRow>
        </dd>
      )}
      {onOpen && (
        <dd className={classes.chevron}>
          <IconChevronRight aria-hidden size={18} />
        </dd>
      )}
    </div>
  );
}
