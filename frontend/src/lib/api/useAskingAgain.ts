import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useEffectEvent, useState } from "react";
import { api, isNetworkFailure } from "./client";
import { isUnanswered } from "./useBehind";

/** How many seconds pass before Binsight is asked again. */
export const secondsBetween = 5;
// Most refusals come at once; the asking still has to be seen.
const shortestAsk = 900;

const pause = (duration: number) => new Promise((resolve) => setTimeout(resolve, duration));

/** Counts the seconds, then asks whether Binsight is there; once it is, reads what is missing. */
export function useAskingAgain(onAnswer?: () => void) {
  const queryClient = useQueryClient();
  const [waited, setWaited] = useState(0);
  const asking = waited === secondsBetween;
  const { refetch } = useQuery({
    queryKey: ["health"],
    queryFn: () => api.get("/api/health", AbortSignal.timeout(secondsBetween * 1000)),
    enabled: false,
    retry: false,
    throwOnError: false,
  });
  const ask = useEffectEvent(async () => {
    const seen = pause(shortestAsk);
    const { error } = await refetch();
    if (!isNetworkFailure(error)) {
      void queryClient.refetchQueries({ type: "active", predicate: isUnanswered });
      onAnswer?.();
    }
    await seen;
    setWaited(0);
  });
  useEffect(() => {
    if (asking) return void ask();
    const counting = setInterval(() => {
      if (!document.hidden) setWaited((seconds) => seconds + 1);
    }, 1000);
    return () => clearInterval(counting);
  }, [asking]);
  const askNow = () => setWaited(secondsBetween);
  useEffect(() => {
    // Back from another app, which may be where the VPN was turned on.
    const askOnReturn = () => {
      if (!document.hidden) setWaited(secondsBetween);
    };
    document.addEventListener("visibilitychange", askOnReturn);
    return () => document.removeEventListener("visibilitychange", askOnReturn);
  }, []);
  return { waited, asking, askNow };
}
