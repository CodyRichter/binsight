import { IconCheck, IconX } from "@tabler/icons-react";
import classes from "./AbilityList.module.css";

export interface Ability {
  words: string;
  can: boolean;
}

/** What something can and can't do, one to a line. */
export function AbilityList({ abilities }: { abilities: Ability[] }) {
  return (
    <ul className={classes.list}>
      {abilities.map(({ words, can }) => {
        const Glyph = can ? IconCheck : IconX;
        return (
          <li key={words} className={classes.ability} data-can={can}>
            <Glyph role="img" aria-label={can ? "Can" : "Can't"} size={20} />
            {words}
          </li>
        );
      })}
    </ul>
  );
}
