import { Fragment, type ReactNode } from "react";
import { ListSection } from "@/components/ListSection";
import { LocationRow } from "@/components/LocationRow";
import { SortableList, type SortableRowParts } from "@/components/SortableList";
import { TreeItemRow } from "@/components/TreeItemRow";
import { itemName, useItemsIn } from "@/features/items";
import { openWithItems, treeRows, type ItemTreeRow, type LocationTreeRow } from "./treeRows";
import { useOpenBranches, type OpenBranches } from "./useOpenBranches";
import type { Location } from "./useLocations";

interface TreeProps {
  locations: Location[];
  heading?: { title: string; action?: ReactNode };
  onPick?: (location: Location) => void;
  onAddInside?: (location: Location) => void;
  /** A location put at another place among its siblings. */
  onReorder?: (location: Location, index: number) => void;
  /** The location whose page is showing, lit in the tree. */
  current?: string;
  /** The item whose page is showing, lit in the tree in its location's place. */
  currentItem?: string;
  /** Open locations list the items kept in them, after the locations inside. */
  listItems?: boolean;
  /** Branches kept open outside the tree, so they stay open from page to page. */
  branches?: OpenBranches;
  /** One line per row with no codes, for the narrow location pane. */
  compact?: boolean;
}

function rowTarget(location: Location, onPick?: (location: Location) => void) {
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
  branches: OpenBranches,
  row: LocationTreeRow,
  sortable?: SortableRowParts,
) {
  const { onPick, onAddInside, current, currentItem, compact } = props;
  const { location, depth, hasChildren, expanded } = row;
  return (
    <LocationRow
      name={location.name}
      locationType={location.type}
      locationIcon={location.icon}
      code={compact ? undefined : location.id}
      compact={compact}
      itemCount={location.item_count}
      {...rowTarget(location, onPick)}
      onAddInside={onAddInside && (() => onAddInside(location))}
      tree
      depth={depth}
      expanded={hasChildren ? expanded : undefined}
      onToggle={hasChildren ? () => branches.toggle(location.id) : undefined}
      sortable={sortable}
      current={!currentItem && location.id === current}
    />
  );
}

/** Every location as a tree; rows open their location, or are picked when onPick is given. */
export function Tree(props: TreeProps) {
  const { heading, onReorder, currentItem, compact } = props;
  const ownBranches = useOpenBranches();
  const branches = props.branches ?? ownBranches;
  const shown = useShownRows(props, branches.open);
  const branch = (row: LocationTreeRow, sortable?: SortableRowParts): ReactNode => (
    <Fragment key={row.location.id}>
      {locationRow(props, branches, row, sortable)}
      {siblings(row.inside.filter((each) => each.kind === "location"))}
      {row.inside.map((each) => each.kind === "item" && itemRow(each, currentItem, compact))}
    </Fragment>
  );
  const siblings = (rows: LocationTreeRow[]): ReactNode => {
    if (!onReorder || rows.length < 2) return rows.map((row) => branch(row));
    return (
      <SortableList
        rows={rows.map((row) => ({ ...row, id: row.location.id }))}
        onMove={(row, index) => onReorder(row.location, index)}
      >
        {branch}
      </SortableList>
    );
  };
  const rows = siblings(shown);
  return heading ? (
    <ListSection {...heading} bare>
      {rows}
    </ListSection>
  ) : (
    <ListSection bare={compact}>{rows}</ListSection>
  );
}
