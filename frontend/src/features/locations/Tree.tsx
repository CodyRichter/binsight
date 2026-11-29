import type { ReactNode } from "react";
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
  /** Sites can be put in order while every branch is closed, when the rows are just the sites. */
  onReorder?: (site: Location, index: number) => void;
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

/** Every location as a tree; rows open their location, or are picked when onPick is given. */
export function Tree(props: TreeProps) {
  const { heading, onPick, onAddInside, onReorder, current, currentItem, compact } = props;
  const ownBranches = useOpenBranches();
  const { open, toggle } = props.branches ?? ownBranches;
  const shown = useShownRows(props, open);
  const row = (
    { location, depth, hasChildren, expanded }: LocationTreeRow,
    sortable?: SortableRowParts,
  ) => (
    <LocationRow
      key={location.id}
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
      onToggle={hasChildren ? () => toggle(location.id) : undefined}
      sortable={sortable}
      current={!currentItem && location.id === current}
    />
  );
  const sites = shown.flatMap((each) =>
    each.kind === "location" ? [{ ...each, id: each.location.id, name: each.location.name }] : [],
  );
  const rows =
    onReorder && open.size === 0 ? (
      <SortableList rows={sites} onMove={(site, index) => onReorder(site.location, index)}>
        {row}
      </SortableList>
    ) : (
      shown.map((each) =>
        each.kind === "location" ? row(each) : itemRow(each, currentItem, compact),
      )
    );
  return heading ? (
    <ListSection {...heading} bare>
      {rows}
    </ListSection>
  ) : (
    <ListSection bare={compact}>{rows}</ListSection>
  );
}
