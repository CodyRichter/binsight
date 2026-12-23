import { ActionIcon } from "@mantine/core";
import { IconChevronDown, IconChevronRight, IconPlus } from "@tabler/icons-react";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router";
import { countWords } from "./countWords";
import { LocationCode } from "./LocationCode";
import { markedText, type Mark } from "./markedText";
import { LocationIcon } from "./LocationIcon";
import type { LocationType } from "./locationIcons";
import type { SortableRowParts } from "./SortableList";
import classes from "./LocationRow.module.css";

type LocationRowProps = {
  name: string;
  locationType: LocationType;
  /** The icon chosen for it, shown in place of its type's. */
  locationIcon?: string | null;
  code?: string;
  itemCount: number;
  /** The parts of the name a search matched. */
  marks?: Mark[];
  onAddInside?: () => void;
  /** Given inside a SortableList, so the row can be dragged by its handle. */
  sortable?: SortableRowParts;
  /** The location whose page is showing, lit in the location pane. */
  current?: boolean;
  /** No code chip and a narrower indent, for the narrow location pane. */
  compact?: boolean;
  /** In a list with item rows, so its icon sits in a thumbnail-wide slot and the names line up. */
  alongItems?: boolean;
} & ({ to: string; onPick?: never } | { onPick: () => void; to?: never }) &
  (
    | { tree: true; depth: number; expanded?: boolean; onToggle?: () => void }
    | { tree?: never; depth?: never; expanded?: never; onToggle?: never }
  );

function toggleControl({ name, tree, expanded, onToggle }: LocationRowProps): ReactNode {
  if (!onToggle) return tree ? <span className={classes.toggleSpace} /> : null;
  const Chevron = expanded ? IconChevronDown : IconChevronRight;
  return (
    <button
      type="button"
      className={classes.toggle}
      aria-label={`${expanded ? "Collapse" : "Expand"} ${name}`}
      aria-expanded={expanded}
      onClick={onToggle}
    >
      <Chevron aria-hidden size={20} />
    </button>
  );
}

function nameControl(props: LocationRowProps, shownName: ReactNode): ReactNode {
  return props.to !== undefined ? (
    <Link
      className={classes.name}
      to={props.to}
      aria-current={props.current ? "page" : undefined}
      aria-keyshortcuts={props.sortable && "Alt+ArrowUp Alt+ArrowDown"}
      onKeyDown={props.sortable?.onKeyDown}
    >
      {shownName}
    </Link>
  ) : (
    <button type="button" className={classes.name} onClick={props.onPick}>
      {shownName}
    </button>
  );
}

function endControls({ name, onAddInside, sortable }: LocationRowProps): ReactNode {
  return (
    <>
      {onAddInside && (
        <ActionIcon
          className={classes.addInside}
          aria-label={`Add location inside ${name}`}
          onClick={onAddInside}
        >
          <IconPlus aria-hidden size={20} />
        </ActionIcon>
      )}
      {sortable?.handle}
    </>
  );
}

function rowFlags({ tree, sortable, current, compact, alongItems }: LocationRowProps) {
  return {
    "data-tree": tree || undefined,
    "data-sortable": Boolean(sortable) || undefined,
    "data-dragging": sortable?.dragging || undefined,
    "data-current": current || undefined,
    "data-compact": compact || undefined,
    "data-along-items": alongItems || undefined,
  };
}

export function LocationRow(props: LocationRowProps) {
  const { name, code, itemCount, depth = 0 } = props;
  const shownName = markedText(name, props.marks, classes.match);
  const { sortable } = props;
  return (
    <li
      ref={sortable?.rowRef}
      className={classes.row}
      {...rowFlags(props)}
      style={{ "--depth": depth, ...sortable?.rowStyle } as CSSProperties}
    >
      {toggleControl(props)}
      <LocationIcon
        type={props.locationType}
        icon={props.locationIcon}
        size={20}
        className={classes.type}
      />
      {nameControl(props, shownName)}
      {code && <LocationCode code={code} />}
      <span className={classes.count}>
        {props.compact ? itemCount : countWords(itemCount, "item")}
      </span>
      {endControls(props)}
    </li>
  );
}
