import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import type { components } from "@/types/api.generated";

type SearchResults = components["schemas"]["SearchResults"];

/** Items matching what is typed, for picking one; the search feature can't be imported here. */
export function useItemSearch(query: string) {
  return useQuery({
    // Search's own key, so its results are refreshed together with search's.
    queryKey: ["search", "items", query],
    queryFn: ({ signal }) =>
      api.get<SearchResults>(`/api/search?${new URLSearchParams({ query })}`, signal),
    placeholderData: keepPreviousData,
    enabled: query.trim() !== "",
    select: (found) => found.results.flatMap((result) => ("item" in result ? [result.item] : [])),
  });
}
