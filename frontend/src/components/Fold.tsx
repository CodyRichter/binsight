import { UnstyledButton } from "@mantine/core";
import { IconChevronRight } from "@tabler/icons-react";
import { useState, type ReactNode } from "react";
import classes from "./Fold.module.css";

interface FoldProps {
  name: string;
  children: ReactNode;
}

/** Something fewer people need, under its name until it is opened. */
export function Fold({ name, children }: FoldProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className={classes.fold}>
      <UnstyledButton className={classes.name} aria-expanded={open} onClick={() => setOpen(!open)}>
        <IconChevronRight aria-hidden size={18} />
        {name}
      </UnstyledButton>
      {open && children}
    </div>
  );
}
