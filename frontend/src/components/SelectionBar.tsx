import { useHotkeys } from "@mantine/hooks";
import { IconX } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { IconButton } from "./IconButton";
import classes from "./SelectionBar.module.css";

interface SelectionBarProps {
  count: number;
  actions: ReactNode;
  onClose: () => void;
}

// Where Escape already closes or cancels something: a menu, a sheet, or a field being typed in.
const ownEscape = '[role="menu"], [role="dialog"], textarea, input:not([type="checkbox"])';

export function SelectionBar({ count, actions, onClose }: SelectionBarProps) {
  const end = ({ target }: KeyboardEvent) => {
    if (!(target instanceof Element && target.closest(ownEscape))) onClose();
  };
  useHotkeys([["Escape", end, { preventDefault: false }]], []);
  return (
    <div className={classes.bar} role="group" aria-label="Selected rows">
      <span className={classes.count}>
        {count > 0 ? `${count} selected` : "Tap items to select"}
      </span>
      <div className={classes.actions}>{actions}</div>
      <IconButton variant="default" label="Close" onClick={onClose}>
        <IconX aria-hidden />
      </IconButton>
    </div>
  );
}
