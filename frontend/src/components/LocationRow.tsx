import { UnstyledButton } from "@mantine/core";
import { IconChevronRight, IconPlus } from "@tabler/icons-react";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router";
import { countWords } from "./countWords";
import { HoverLabel } from "./HoverLabel";
import { IconButton } from "./IconButton";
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
  /** The location whose page is showing, or the one picked already. */
  current?: boolean;
  /** No code chip and a narrower indent, for the narrow location pane. */
  compact?: boolean;
  /** In a list with item rows, so its icon sits in a thumbnail-wide slot and the names line up. */
  alongItems?: boolean;
} & (
  | { to: string; onPick?: never; reordering?: never; sortable?: never }
  | { onPick: () => void; to?: never; reordering?: never; sortable?: never }
  /** Put in order instead of opened; one with no siblings has nothing to be sorted among. */
  | { reordering: true; sortable?: SortableRowParts; to?: never; onPick?: never }
) &
  (
    | { tree: true; depth: number; expanded?: boolean; onToggle?: () => void; branch?: ReactNode }
    | { tree?: never; depth?: never; expanded?: never; onToggle?: never; branch?: never }
  );

function toggleControl({ name, tree, expanded, onToggle }: LocationRowProps): ReactNode {
  if (!onToggle) return tree ? <span className={classes.toggleSpace} /> : null;
  return (
    <UnstyledButton
      className={classes.toggle}
      aria-label={`${expanded ? "Collapse" : "Expand"} ${name}`}
      aria-expanded={expanded}
      onClick={onToggle}
    >
      <IconChevronRight aria-hidden size={20} />
    </UnstyledButton>
  );
}

function nameControl(props: LocationRowProps, shownName: ReactNode): ReactNode {
  return props.to !== undefined ? (
    <Link
      className={classes.name}
      to={props.to}
      data-row-name
      aria-current={props.current ? "page" : undefined}
      aria-description={props.compact ? countWords(props.itemCount, "item") : undefined}
    >
      {shownName}
    </Link>
  ) : (
    <UnstyledButton
      className={classes.name}
      data-row-name
      aria-current={props.current ? "true" : undefined}
      aria-keyshortcuts={props.sortable && "Alt+ArrowUp Alt+ArrowDown"}
      onClick={props.onPick}
      onKeyDown={props.sortable?.onKeyDown}
    >
      {shownName}
    </UnstyledButton>
  );
}

function countShown({ itemCount, compact, to }: LocationRowProps): ReactNode {
  const words = countWords(itemCount, "item");
  if (!compact || to === undefined) return <span className={classes.count}>{words}</span>;
  // A second way into the link beside it, so pointing at the number can say what it counts.
  return (
    <HoverLabel label={words} position="right">
      <Link className={classes.count} to={to} tabIndex={-1} aria-hidden>
        {itemCount}
      </Link>
    </HoverLabel>
  );
}

function endControls(props: LocationRowProps): ReactNode {
  const { name, onAddInside, reordering, sortable } = props;
  return (
    <>
      {reordering ? sortable?.handle : countShown(props)}
      {onAddInside && (
        <IconButton
          className={classes.addInside}
          label={`Add location inside ${name}`}
          hoverLabel="Add location"
          onClick={onAddInside}
        >
          <IconPlus aria-hidden size={20} />
        </IconButton>
      )}
    </>
  );
}

function rowFlags(props: LocationRowProps) {
  const { tree, reordering, sortable, current, compact, alongItems } = props;
  return {
    "data-tree": tree || undefined,
    "data-reordering": reordering,
    "data-sortable": Boolean(sortable) || undefined,
    "data-dragging": sortable?.dragging || undefined,
    "data-current": current || undefined,
    "data-compact": compact || undefined,
    "data-along-items": alongItems || undefined,
  };
}

export function LocationRow(props: LocationRowProps) {
  const { name, code, depth = 0 } = props;
  const shownName = markedText(name, props.marks, classes.match);
  const { sortable } = props;
  return (
    <li>
      <div
        ref={sortable?.rowRef}
        className={classes.row}
        {...rowFlags(props)}
        {...sortable?.listeners}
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
        {endControls(props)}
      </div>
      {props.branch}
    </li>
  );
}
