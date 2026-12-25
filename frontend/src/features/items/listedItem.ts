import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import type { components } from "@/types/api.generated";

type Item = components["schemas"]["Item"];
type SearchResults = components["schemas"]["SearchResults"];
type ListedPage = { items: Item[] } | SearchResults;
type Listed = Item[] | InfiniteData<ListedPage> | object;

// The last two are the views and search features' keys, which cannot be imported here.
const listKeys = [["items", "in"], ["items", "inbox"], ["views"], ["search"]];

function itemsOnPage(page: ListedPage): Item[] {
  if ("items" in page) return page.items;
  return page.results.flatMap((result) => ("item" in result ? [result.item] : []));
}

function itemsListed(listed: Listed): Item[] {
  if (Array.isArray(listed)) return listed;
  return "pages" in listed ? listed.pages.flatMap(itemsOnPage) : [];
}

/** The item as the list read last shows it, which is all its own address would answer. */
export function listedItem(queryClient: QueryClient, itemId: string): Item | undefined {
  const lists = listKeys
    .flatMap((queryKey) => queryClient.getQueryCache().findAll({ queryKey }))
    .filter(({ state }) => state.data !== undefined && !state.isInvalidated)
    .sort((one, other) => other.state.dataUpdatedAt - one.state.dataUpdatedAt);
  for (const list of lists) {
    const item = itemsListed(list.state.data as Listed).find((each) => each.id === itemId);
    if (item) return item;
  }
  return undefined;
}
