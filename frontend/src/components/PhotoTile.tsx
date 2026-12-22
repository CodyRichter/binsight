import { Checkbox } from "@mantine/core";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Photo } from "./Photo";
import classes from "./PhotoTile.module.css";

interface PhotoTileProps {
  /** Null for an item added by photo and not named yet; it reads "Unnamed". */
  name: string | null;
  to: string;
  /** Up to three; the first is the largest. */
  photoUrls: string[];
  /** What shows with no photo. */
  icon: ReactNode;
  /** The words under the name: a count, a code, a status. */
  children?: ReactNode;
  /** Under the words, such as a quantity stepper. */
  controls?: ReactNode;
  /** One icon button over the photo's corner. */
  action?: ReactNode;
  /** Its photo steps back, as for an item that is out. */
  dimmed?: boolean;
  /** For bulk edit; while picking, the whole tile picks instead of opening. */
  select?: { selected: boolean; picking: boolean; onChange: (selected: boolean) => void };
}

function pickBox(name: string, select: PhotoTileProps["select"]): ReactNode {
  if (!select) return null;
  return (
    <label className={classes.pick} data-picking={select.picking || undefined}>
      <Checkbox
        size="sm"
        aria-label={`Select ${name}`}
        checked={select.selected}
        onChange={(event) => select.onChange(event.currentTarget.checked)}
      />
    </label>
  );
}

function photos({ photoUrls, icon }: PhotoTileProps): ReactNode {
  if (photoUrls.length === 0) return icon;
  return photoUrls.map((url) => (
    <Photo key={url} className={classes.photo} photoUrl={url} size="tile" />
  ));
}

/** A thing shown by its photos: its name and a few words under them, all opening its page. */
export function PhotoTile(props: PhotoTileProps) {
  const { to, photoUrls, children, controls, action, dimmed, select } = props;
  const name = props.name ?? "Unnamed";
  return (
    <li
      className={classes.tile}
      data-dimmed={dimmed || undefined}
      data-picking={select?.picking || undefined}
      data-selected={select?.selected || undefined}
    >
      <div className={classes.photos} data-count={photoUrls.length}>
        {photos(props)}
      </div>
      <div className={classes.caption}>
        <Link className={classes.name} to={to} data-unnamed={props.name === null || undefined}>
          {name}
        </Link>
        {children}
      </div>
      {controls && <div className={classes.controls}>{controls}</div>}
      {action && <div className={classes.corner}>{action}</div>}
      {pickBox(name, select)}
    </li>
  );
}
