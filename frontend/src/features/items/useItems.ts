import {
  keepPreviousData,
  useQueries,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import type { components } from "@/types/api.generated";
import { listedItem } from "./listedItem";

export type Item = components["schemas"]["Item"];
type ItemPage = components["schemas"]["Page_Item_"];

export const itemListsKey = ["items", "in"] as const;
export const inboxKey = ["items", "inbox"] as const;

/** Where new items go: a location, or the inbox when it is null. */
export interface Destination {
  id: string;
  name: string;
  path: Item["path"];
}

/** Reads every list of items again: the inbox and its count, and search results among them. */
export async function refreshItemLists(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: itemListsKey }),
    queryClient.invalidateQueries({ queryKey: inboxKey }),
    // Search results list items too; the key is the search feature's, which cannot be imported here.
    queryClient.invalidateQueries({ queryKey: ["search"] }),
  ]);
}

export function itemListKey(locationId: string, everythingInside: boolean) {
  return [...itemListsKey, locationId, everythingInside] as const;
}

export function itemKey(itemId: string) {
  return ["items", "one", itemId] as const;
}

// The design has no "more" control, so every page is read before the list shows.
async function everyItem(locationId: string, everythingInside: boolean, signal: AbortSignal) {
  const items: Item[] = [];
  let cursor: string | null = null;
  do {
    const query = new URLSearchParams({
      location_id: locationId,
      everything_inside: String(everythingInside),
      limit: "200",
    });
    if (cursor) query.set("cursor", cursor);
    const page: ItemPage = await api.get<ItemPage>(`/api/items?${query}`, signal);
    items.push(...page.items);
    cursor = page.next_cursor;
  } while (cursor);
  return items;
}

/** The items in a location, oldest first, or in it and every location beneath it. */
export function useLocationItems(locationId: string, everythingInside: boolean, enabled = true) {
  return useQuery({
    queryKey: itemListKey(locationId, everythingInside),
    queryFn: ({ signal }) => everyItem(locationId, everythingInside, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** The items kept directly in each of these locations, once each has been read; none for one that was refused. */
export function useItemsIn(locationIds: string[]): Map<string, Item[]> {
  return useQueries({
    queries: locationIds.map((locationId) => ({
      queryKey: itemListKey(locationId, false),
      queryFn: ({ signal }: { signal: AbortSignal }) => everyItem(locationId, false, signal),
      // Its location may have been deleted since the tree was read, which must not take the page away.
      throwOnError: false,
    })),
    combine: (results) =>
      new Map(
        results.flatMap((result, index) =>
          result.isPending ? [] : [[locationIds[index], result.data ?? []] as const],
        ),
      ),
  });
}

/** One item, with the path of its home location: as a list has it already, until it is read again. */
export function useItem(itemId: string, enabled = true) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: itemKey(itemId),
    queryFn: ({ signal }) => api.get<Item>(`/api/items/${itemId}`, signal),
    initialData: () => listedItem(queryClient, itemId),
    initialDataUpdatedAt: 0,
    enabled,
  });
}
