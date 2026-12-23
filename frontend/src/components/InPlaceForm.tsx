import { Button } from "@mantine/core";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ButtonRow } from "./ButtonRow";
import classes from "./InPlaceForm.module.css";

interface InPlaceFormProps {
  /** Names the form for a screen reader: the words of the button that opened it. */
  label: string;
  /** The word on the button that sends it. */
  submit: string;
  onSubmit: () => void;
  onCancel: () => void;
  children: ReactNode;
}

/** Gives focus back to what had it before the form opened, unless it has moved elsewhere since. */
function useFocusBack() {
  const [opener] = useState(() => document.activeElement);
  useEffect(
    () => () => {
      if (document.activeElement === document.body && opener instanceof HTMLElement) opener.focus();
    },
    [opener],
  );
}

/** A few fields opened under the button that asks for them, with their own two buttons. */
export function InPlaceForm({ label, submit, onSubmit, onCancel, children }: InPlaceFormProps) {
  useFocusBack();
  const send = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <form aria-label={label} className={classes.form} onSubmit={send}>
      {children}
      <ButtonRow slim>
        <Button type="submit" variant="strong">
          {submit}
        </Button>
        <Button variant="quiet" onClick={onCancel}>
          Cancel
        </Button>
      </ButtonRow>
    </form>
  );
}
