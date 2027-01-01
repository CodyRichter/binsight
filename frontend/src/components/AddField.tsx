import { IconPlus } from "@tabler/icons-react";
import type { ComponentProps, ReactNode } from "react";
import classes from "./AddField.module.css";

interface AddFieldProps extends Omit<ComponentProps<"input">, "children"> {
  /** In place of the plus: the photo the field asks a name for. */
  icon?: ReactNode;
  /** In place of the one-line field: one that holds several names. */
  several?: ReactNode;
  /** After the field, inside its border: the camera. */
  children?: ReactNode;
}

/** The bordered field that adds items by name, with its buttons inside it. */
export function AddField({ icon, several, children, ...input }: AddFieldProps) {
  return (
    <div className={classes.field}>
      {icon ?? <IconPlus aria-hidden className={classes.plus} />}
      {several ?? <input className={classes.input} enterKeyHint="done" {...input} />}
      {children}
    </div>
  );
}
