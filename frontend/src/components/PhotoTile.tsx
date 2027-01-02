import { Checkbox } from "@mantine/core";
import type { ReactNode } from "react";
import { Link } from "react-router";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { LocationCode } from "./LocationCode";
import { Photo } from "./Photo";
import classes from "./PhotoTile.module.css";

interface PhotoTileProps {
  /** Null for an item added by photo and not named yet; it reads "Unnamed". */
  name: string | null;
  to: string;
  /** Up to three; the first is the largest. */
  photos: PhotoSource[];
  /** What shows with no photo. */
  icon: ReactNode;
  /** In place of the name, for an unnamed thing to be given one; the photo alone opens its page. */
  nameField?: ReactNode;
  /** The words under the name: a count, a code, a status. */
  children?: ReactNode;
  /** A location's code after the words, from 48em. */
  code?: string;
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

function pictures({ photos, icon }: PhotoTileProps): ReactNode {
  if (photos.length === 0) return icon;
  return photos.map((photo) => (
    <Photo key={photo.url} className={classes.photo} photo={photo} size="tile" />
  ));
}

function tileName({ name, to, nameField }: PhotoTileProps): ReactNode {
  if (nameField) {
    return (
      <>
        <Link className={classes.cover} to={to} aria-label={name ?? "Unnamed"} />
        <div className={classes.nameField}>{nameField}</div>
      </>
    );
  }
  return (
    <Link className={classes.name} to={to} data-unnamed={name === null || undefined}>
      {name ?? "Unnamed"}
    </Link>
  );
}

function caption(props: PhotoTileProps): ReactNode {
  const { children, code } = props;
  return (
    <div className={classes.caption}>
      {tileName(props)}
      {children}
      {code && (
        <span className={classes.code}>
          <LocationCode code={code} />
        </span>
      )}
    </div>
  );
}

/** A thing shown by its photos: its name and a few words under them, all opening its page. */
export function PhotoTile(props: PhotoTileProps) {
  const { photos, controls, action, dimmed, select } = props;
  return (
    <li
      className={classes.tile}
      data-dimmed={dimmed || undefined}
      data-picking={select?.picking || undefined}
      data-selected={select?.selected || undefined}
    >
      <div className={classes.photos} data-count={photos.length}>
        {pictures(props)}
      </div>
      {caption(props)}
      {controls && <div className={classes.controls}>{controls}</div>}
      {action && <div className={classes.corner}>{action}</div>}
      {pickBox(props.name ?? "Unnamed", select)}
    </li>
  );
}
