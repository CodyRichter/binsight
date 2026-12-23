import { Checkbox } from "@mantine/core";
import classes from "./LabelTile.module.css";

interface LabelTileProps {
  name: string;
  code: string;
  imageUrl: string;
  selected: boolean;
  onChange: (selected: boolean) => void;
}

/** One label on a label sheet: a tap anywhere on it picks whether it prints. */
export function LabelTile({ name, code, imageUrl, selected, onChange }: LabelTileProps) {
  return (
    <li className={classes.tile} data-selected={selected || undefined}>
      <img className={classes.image} src={imageUrl} alt={`Label ${code}`} />
      <Checkbox
        size="sm"
        classNames={{ root: classes.choice, label: classes.name }}
        label={name}
        checked={selected}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
    </li>
  );
}
