import { ListSection } from "@/components/ListSection";
import { ItemListRow, MergeButton, pathFromRoom, type ItemSelection } from "@/features/items";
import { addedDays } from "./addedDays";
import { listedReason } from "./listedReason";
import { NeedsDetails } from "./NeedsDetails";
import type { ViewItem, ViewName } from "./useViews";

interface ListedItemsProps {
  view: ViewName;
  items: ViewItem[];
  /** Whether there are more to read, so the last day's count is not known yet. */
  more: boolean;
  selection: ItemSelection;
}

const saidStatuses: Partial<Record<ViewName, ViewItem["status"]>> = {
  out: "out",
  missing: "missing",
};

/** The items a view lists, each with why it is there; those just added are under their day. */
export function ListedItems({ view, items, more, selection }: ListedItemsProps) {
  if (view === "needs-details") {
    return <NeedsDetails items={items} more={more} selection={selection} />;
  }
  const row = (item: ViewItem) => (
    <ItemListRow
      key={item.id}
      item={item}
      path={pathFromRoom(item.path)}
      reason={listedReason(view, item)}
      saidStatus={saidStatuses[view]}
      select={selection.select?.(item)}
      action={view === "possible-duplicates" && <MergeButton item={item} />}
    />
  );
  if (view !== "recently-added") return <ListSection columns>{items.map(row)}</ListSection>;
  const days = addedDays(items, new Date());
  return days.map(({ title, items: added }, index) => (
    <ListSection
      key={title}
      title={title}
      count={more && index === days.length - 1 ? undefined : added.length}
      columns
    >
      {added.map(row)}
    </ListSection>
  ));
}
