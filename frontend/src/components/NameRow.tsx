import { Combobox, UnstyledButton } from "@mantine/core";
import { IconCheck } from "@tabler/icons-react";
import { useContext, type ReactNode } from "react";
import { NamePickerContext } from "./NamePicker";
import classes from "./NameRow.module.css";

interface NameRowProps {
  name: string;
  /** How many items have it, at the right; left out for a name not used yet. */
  itemCount?: number;
  /** After the name, in muted text: where a location is. */
  detail?: string;
  /** A 20px icon before the name, such as a location type's. */
  icon?: ReactNode;
  /** The one now in use, marked with a check. */
  chosen?: boolean;
  /** Takes something away. */
  danger?: boolean;
  onPick: () => void;
}

/** A row that picks a category, tag, type or action by its name; in a `NamePicker`, one of its options. */
export function NameRow(props: NameRowProps) {
  const { name, itemCount, icon, detail, chosen, danger, onPick } = props;
  const option = useContext(NamePickerContext) !== null;
  const after = (
    <>
      {detail && <span className={classes.detail}>{detail}</span>}
      {itemCount !== undefined && <span className={classes.count}>{itemCount}</span>}
      {chosen && <IconCheck aria-hidden size={20} className={classes.chosen} />}
    </>
  );
  if (option) {
    return (
      <Combobox.Option value={name} className={classes.row} onClick={onPick}>
        {icon && <span className={classes.icon}>{icon}</span>}
        <span className={classes.name}>{name}</span>
        {after}
      </Combobox.Option>
    );
  }
  return (
    <li className={classes.row} data-danger={danger || undefined}>
      {icon && <span className={classes.icon}>{icon}</span>}
      <UnstyledButton className={classes.name} aria-current={chosen || undefined} onClick={onPick}>
        {name}
      </UnstyledButton>
      {after}
    </li>
  );
}
