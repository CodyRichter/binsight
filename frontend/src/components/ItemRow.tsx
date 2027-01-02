import { Checkbox, UnstyledButton } from "@mantine/core";
import { IconPackageExport, IconPackageImport } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { IconButton } from "./IconButton";
import { markedText, type Mark } from "./markedText";
import { Path, type PathSegment } from "./Path";
import { QuantityStepper } from "./QuantityStepper";
import { StatusBadge, type Status } from "./StatusBadge";
import { Thumbnail } from "./Thumbnail";
import classes from "./ItemRow.module.css";

type ItemRowProps = {
  /** Null for an item added by photo and not named yet; it reads "Unnamed". */
  name: string | null;
  path?: PathSegment[];
  photo?: PhotoSource;
  status?: Status;
  /** Who has it, while it is out. */
  outWith?: string;
  /** Why this list has it, at the row's end: since when it is out, or when its warranty ends. */
  reason?: string;
  /** The status the list's title has said already, so the row leaves it out. */
  saidStatus?: Status;
  quantity?: number;
  onQuantityChange?: (quantity: number) => void;
  /** Given while it is in its place; the row's one button. */
  onTake?: () => void;
  /** Given while it is out or missing, in Take's place. */
  onPutBack?: () => void;
  /** In place of Take or Put back, where a list is about doing something else. */
  action?: ReactNode;
  /** In place of action, for buttons that go under the name where they do not fit beside it. */
  wideAction?: ReactNode;
  /** The parts of the name a search matched. */
  marks?: Mark[];
  selected?: boolean;
  /** For bulk edit: a box on the thumbnail's corner, the thumbnail its target, selects the row. */
  select?: { selected: boolean; onChange: (selected: boolean) => void };
} & (
  | { to: string; onPick?: never }
  // In a sheet the row picks the item instead of opening it.
  | { onPick: () => void; to?: never }
);

function rowName(props: ItemRowProps): ReactNode {
  const name = markedText(props.name ?? "Unnamed", props.marks, classes.match);
  const unnamed = props.name === null || undefined;
  if (props.to === undefined) {
    return (
      <UnstyledButton className={classes.name} data-unnamed={unnamed} onClick={props.onPick}>
        {name}
      </UnstyledButton>
    );
  }
  return (
    <Link className={classes.name} data-unnamed={unnamed} to={props.to}>
      {name}
    </Link>
  );
}

function statusWord({ status = "in_place", outWith, saidStatus }: ItemRowProps): ReactNode {
  if (status === saidStatus && !outWith) return null;
  return <StatusBadge status={status} outWith={outWith} />;
}

function metaLine(props: ItemRowProps): ReactNode {
  const { path, status = "in_place", reason } = props;
  if (!path && status === "in_place") return null;
  return (
    <div className={classes.meta}>
      {path && path.length > 0 && <Path segments={path} />}
      {path?.length === 0 && <span className={classes.words}>No location</span>}
      {!reason && statusWord(props)}
    </div>
  );
}

function reasonWords(props: ItemRowProps): ReactNode {
  if (!props.reason) return null;
  return (
    <div className={classes.reason}>
      {statusWord(props)}
      <span className={classes.words}>{props.reason}</span>
    </div>
  );
}

function placeButton({ name, onTake, onPutBack, action }: ItemRowProps): ReactNode {
  if (action) return <div className={classes.action}>{action}</div>;
  const onClick = onTake ?? onPutBack;
  if (!onClick) return null;
  const [verb, PlaceIcon] = onTake
    ? (["Take out", IconPackageExport] as const)
    : (["Put back", IconPackageImport] as const);
  // One button for both, so focus stays on it when a tap turns one into the other.
  return (
    <IconButton
      className={classes.action}
      label={`${verb} ${name ?? "Unnamed"}`}
      hoverLabel={verb}
      onClick={onClick}
    >
      <PlaceIcon aria-hidden />
    </IconButton>
  );
}

function rowControls(props: ItemRowProps): ReactNode {
  const { quantity = 1, onQuantityChange } = props;
  return (
    <>
      {quantity > 1 && onQuantityChange && (
        <span className={classes.quantity}>
          <QuantityStepper value={quantity} onChange={onQuantityChange} />
        </span>
      )}
      {quantity > 1 && !onQuantityChange && <span className={classes.count}>×{quantity}</span>}
      {placeButton(props)}
    </>
  );
}

function leading(props: ItemRowProps): ReactNode {
  const { select, photo, name } = props;
  if (!select) return <Thumbnail photo={photo} />;
  // The whole thumbnail is the box's target, so the box can be a small badge on its corner.
  return (
    <label className={classes.pick} data-selected={select.selected || undefined}>
      <Thumbnail photo={photo} />
      <Checkbox
        className={classes.pickBox}
        size="sm"
        aria-label={`Select ${name ?? "Unnamed"}`}
        checked={select.selected}
        onChange={(event) => select.onChange(event.currentTarget.checked)}
      />
    </label>
  );
}

function words(props: ItemRowProps): ReactNode {
  const main = (
    <div className={classes.main}>
      {rowName(props)}
      {metaLine(props)}
      {reasonWords(props)}
    </div>
  );
  if (!props.wideAction) return main;
  return (
    <div className={classes.wide}>
      {main}
      <div className={classes.action}>{props.wideAction}</div>
    </div>
  );
}

export function ItemRow(props: ItemRowProps) {
  return (
    <li
      className={classes.row}
      data-selected={props.selected || props.select?.selected || undefined}
      data-action={props.onTake || props.onPutBack || props.action ? true : undefined}
    >
      {leading(props)}
      {words(props)}
      {rowControls(props)}
    </li>
  );
}
