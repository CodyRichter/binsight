import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import type { components, operations } from "@/types/api.generated";

export type ViewItem = components["schemas"]["ViewItem"];
export type ViewSummary = components["schemas"]["ViewSummary"];
export type ViewName = ViewSummary["view"];
type ViewSummaries = components["schemas"]["Page_ViewSummary_"];
type ViewRows = operations["list_view_rows"]["responses"][200]["content"]["application/json"];

export const viewsKey = ["views"] as const;

/** Every view with its count. */
export function useViews(fromFrame = false) {
  return useQuery({
    // A failure in the frame must not take the page beside it away.
    ...(fromFrame && { throwOnError: false }),
    queryKey: viewsKey,
    // The views fit on one page.
    queryFn: ({ signal }) => api.get<ViewSummaries>("/api/views", signal),
    select: (page) => page.items,
  });
}

/** How many items need details, for the navigation. */
export function useNeedsDetailsCount(): number | undefined {
  return useViews(true).data?.find((each) => each.view === "needs-details")?.count;
}

/** One page of what a view lists, from the start or a cursor. */
export function viewPage(
  view: ViewName,
  cursor: string | null,
  signal?: AbortSignal,
): Promise<ViewRows> {
  const from = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  return api.get<ViewRows>(`/api/views/${view}${from}`, signal);
}

/** What one view lists, a page at a time. */
export function useViewRows(view: ViewName) {
  return useInfiniteQuery({
    queryKey: [...viewsKey, view],
    queryFn: ({ pageParam, signal }) => viewPage(view, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.next_cursor,
  });
}
