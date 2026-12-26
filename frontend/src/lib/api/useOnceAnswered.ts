import { useQuery } from "@tanstack/react-query";
import { useEffect, useEffectEvent } from "react";
import { api } from "./client";

/** While waiting, asks Binsight every few seconds whether it is there, and calls back once it is. */
export function useOnceAnswered(waiting: boolean, callBack?: () => void) {
  const { isSuccess } = useQuery({
    queryKey: ["health"],
    queryFn: ({ signal }) => api.get("/api/health", signal),
    enabled: waiting,
    // An answer from an earlier wait says nothing about this one.
    gcTime: 0,
  });
  const answered = useEffectEvent(() => callBack?.());
  useEffect(() => {
    if (waiting && isSuccess) answered();
  }, [waiting, isSuccess]);
}
