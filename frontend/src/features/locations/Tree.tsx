import type { ReactNode } from "react";
import { ListSection } from "@/components/ListSection";
import { LocationRow } from "@/components/LocationRow";
import { SortableList, type SortableRowParts } from "@/components/SortableList";
import { TreeBranch } from "@/components/TreeBranch";
import { TreeItemRow } from "@/components/TreeItemRow";
import { itemName, useItemsIn } from "@/features/items";
import { openWithItems, treeRows, type ItemTreeRow, type LocationTreeRow } from "./treeRows";
import type { OpenBranches } from "./useOpenBranches";
import type { Location } from "./useLocations";

interface TreeProps {
  locations: Location[];
  onPick?: (location: Location) => void;
  onAddInside?: (location: Location) => void;
  /** Given while reordering: a location put at another place among its siblings. */
  onReorder?: (location: Location, index: number) => void;
  /** The location whose page is showing, or the one picked already, lit in the tree. */
  current?: string;
  /** The item whose page is showing, lit in the tree in its location's place. */
  currentItem?: string;
  /** Open locations list the items kept in them, after the locations inside. */
  listItems?: boolean;
  /** Which branches are open, kept outside the tree so they can stay open from page to page. */
  branches: OpenBranches;
  /** One line per row with no codes, for the narrow location pane. */
  compact?: boolean;
}

function rowUse(props: TreeProps, location: Location, sortable?: SortableRowParts) {
  const { onReorder, onPick } = props;
  if (onReorder) return { reordering: true as const, sortable };
  return onPick ? { onPick: () => onPick(location) } : { to: `/locations/${location.id}` };
}

function itemRow({ item, depth }: ItemTreeRow, currentItem?: string, compact?: boolean) {
  return (
    <TreeItemRow
      key={item.id}
      name={itemName(item.name)}
      to={`/items/${item.id}`}
      depth={depth}
      photoUrl={item.photo_url ?? undefined}
      quantity={item.quantity}
      current={item.id === currentItem}
      compact={compact}
    />
  );
}

function useShownRows(props: TreeProps, open: Set<string>) {
  const { locations, listItems } = props;
  const itemsIn = useItemsIn(listItems ? openWithItems(locations, open) : []);
  return treeRows(locations, open, listItems ? itemsIn : undefined);
}

function locationRow(
  props: TreeProps,
  row: LocationTreeRow,
  parts: { sortable?: SortableRowParts; branch: ReactNode },
) {
  const { sortable, branch } = parts;
  const { onAddInside, current, currentItem, compact, branches } = props;
  const { location, depth, hasChildren, expanded } = row;
  return (
    <LocationRow
      key={location.id}
      name={location.name}
      locationType={location.type}
      locationIcon={location.icon}
      code={compact ? undefined : location.id}
      compact={compact}
      itemCount={location.item_count}
      {...rowUse(props, location, sortable)}
      onAddInside={onAddInside && (() => onAddInside(location))}
      tree
      branch={branch}
      depth={depth}
      expanded={hasChildren ? expanded && !sortable?.dragging : undefined}
      onToggle={hasChildren ? () => branches.toggle(location.id) : undefined}
      current={!currentItem && location.id === current}
    />
  );
}

/** How a row's branch stands: closed while it is dragged, and moving only when its chevron was pressed. */
function branchState(props: TreeProps, row: LocationTreeRow, dragging = false) {
  const animated = !props.onReorder && props.branches.toggled === row.location.id;
  return { animated, open: row.expanded && !dragging && (row.itemsRead || !animated) };
}

/** Every location as a tree; rows open their location, or are picked or reordered when asked to be. */
export function Tree(props: TreeProps) {
  const { onReorder, currentItem, compact, branches } = props;
  const shown = useShownRows(props, branches.open);
  const branch = (row: LocationTreeRow, dragging?: boolean): ReactNode =>
    row.hasChildren && (
      <TreeBranch {...branchState(props, row, dragging)}>
        {siblings(row.inside.filter((each) => each.kind === "location"))}
        {row.inside.map((each) => each.kind === "item" && itemRow(each, currentItem, compact))}
      </TreeBranch>
    );
  const rowWithBranch = (row: LocationTreeRow, sortable?: SortableRowParts): ReactNode =>
    locationRow(props, row, { sortable, branch: branch(row, sortable?.dragging) });
  const siblings = (rows: LocationTreeRow[]): ReactNode => {
    if (!onReorder || rows.length < 2) return rows.map((row) => rowWithBranch(row));
    return (
      <SortableList
        rows={rows.map((row) => ({ ...row, id: row.location.id }))}
        onMove={(row, index) => onReorder(row.location, index)}
      >
        {rowWithBranch}
      </SortableList>
    );
  };
  const rows = siblings(shown);
  return (
    <ListSection bare={compact} inset={!compact}>
      {rows}
    </ListSection>
  );
}
