import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

/** Reads what is on screen again on moving to another page, so the frame that stays keeps up with it. */
export function useFreshFrame(pathname: string) {
  const queryClient = useQueryClient();
  useEffect(() => {
    // The new page's own reads have started already, and are left to finish.
    void queryClient.refetchQueries({ type: "active", stale: true }, { cancelRefetch: false });
  }, [queryClient, pathname]);
}
