import { Chip } from "@mantine/core";
import type { ComponentProps } from "react";
import classes from "./PersonChip.module.css";
import { PersonMark } from "./PersonMark";
import { personName } from "./personName";

interface PersonChipProps {
  value: string;
  person: ComponentProps<typeof PersonMark>["person"];
  /** How many of what is listed are theirs. */
  count: number;
}

/** One person in a row of chips that keeps a list to what is theirs. */
export function PersonChip({ value, person, count }: PersonChipProps) {
  return (
    <Chip value={value}>
      <span className={classes.person}>
        <PersonMark size="icon" person={person} />
        {personName(person)} <span className={classes.count}>{count}</span>
      </span>
    </Chip>
  );
}
