import { notifyManager, useQueryClient, type Query } from "@tanstack/react-query";
import { useCallback, useSyncExternalStore } from "react";
import { isNetworkFailure } from "./client";

function isUnanswered({ state }: Query): boolean {
  return state.data === undefined && state.errorUpdateCount > 0;
}

/** Whether the page shows what it read before Binsight stopped answering, with no part of it missing. */
export function useBehind(): boolean {
  const cache = useQueryClient().getQueryCache();
  return useSyncExternalStore(
    useCallback((notify) => cache.subscribe(notifyManager.batchCalls(notify)), [cache]),
    () => {
      const onScreen = cache.findAll({ type: "active" });
      return (
        onScreen.some(({ state }) => isNetworkFailure(state.error)) && !onScreen.some(isUnanswered)
      );
    },
  );
}
