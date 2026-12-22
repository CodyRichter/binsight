import type { QueryClient } from "@tanstack/react-query";

/** Reads again every list an item can be in, its page and history, and the counts. */
export async function refreshEverything(queryClient: QueryClient): Promise<void> {
  // Most of these keys are other features', which cannot be imported here.
  await Promise.all(
    ["items", "search", "views", "locations", "history"].map((key) =>
      queryClient.invalidateQueries({ queryKey: [key] }),
    ),
  );
}
