import { notifyManager, useQueryClient, type Query } from "@tanstack/react-query";
import { useCallback, useSyncExternalStore } from "react";
import { isNetworkFailure } from "./client";

/** Whether Binsight has not answered for this, however often it was asked. */
export function isUnanswered({ state }: Query): boolean {
  // Asking again clears the error of a query that has nothing yet, though it is still unanswered.
  const askedAgain = state.status === "pending" && state.errorUpdateCount > 0;
  return askedAgain || isNetworkFailure(state.error);
}

/** Whether Binsight did not answer for something on screen, which may be older than it looks. */
export function useBehind(): boolean {
  const cache = useQueryClient().getQueryCache();
  return useSyncExternalStore(
    useCallback((notify) => cache.subscribe(notifyManager.batchCalls(notify)), [cache]),
    () => cache.findAll({ type: "active" }).some(isUnanswered),
  );
}
