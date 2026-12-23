import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import type { components } from "@/types/api.generated";

export type InsuranceList = components["schemas"]["InsuranceList"];
export type InsuredItem = components["schemas"]["InsuredItem"];
export type ContentsSheet = components["schemas"]["ContentsSheet"];

/** Everything still owned in the home, or in one location and everything inside it. */
export function useInsuranceList(locationId: string | undefined) {
  const query = locationId ? `?location_id=${encodeURIComponent(locationId)}` : "";
  return useQuery({
    queryKey: ["insurance-list", locationId ?? null],
    queryFn: ({ signal }) => api.get<InsuranceList>(`/api/insurance-list${query}`, signal),
  });
}

/** A location's contents to print, grouped by the location each item is kept in. */
export function useContentsSheet(locationId: string) {
  return useQuery({
    queryKey: ["contents-sheet", locationId],
    queryFn: ({ signal }) =>
      api.get<ContentsSheet>(`/api/contents-sheet/${encodeURIComponent(locationId)}`, signal),
  });
}
