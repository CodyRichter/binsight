import type { UseQueryResult } from "@tanstack/react-query";
import type { PageStatus } from "@/components/PageState";

/** Says which page state a query's progress calls for. */
export function pageStatusOf(query: UseQueryResult): PageStatus {
  const answered = query.data !== undefined && !query.isPlaceholderData;
  // Only a network failure reaches here; any other error is thrown to the frame's boundary. It is
  // counted, since the error itself is cleared each time the query is asked again.
  if (!answered && query.errorUpdateCount > 0) return "unreachable";
  return query.isPending ? "loading" : "ready";
}
