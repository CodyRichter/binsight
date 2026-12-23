import { useMutation } from "@tanstack/react-query";
import { putBack, useBulkEdits } from "@/features/items";
import { showToast } from "@/lib/toast";
import { viewPage } from "./useViews";

/** Every item out with no one, from every page of the view and not only those on screen. */
async function outWithNoOne(): Promise<string[]> {
  const ids: string[] = [];
  let cursor: string | null = null;
  do {
    const page = await viewPage("out", cursor);
    ids.push(...page.items.filter((item) => !item.out_with).map((item) => item.id));
    cursor = page.next_cursor;
  } while (cursor);
  return ids;
}

/** Puts back everything that is out as one change, except what a person has, with Undo. */
export function usePutAllBack(): () => void {
  const edits = useBulkEdits(() => undefined);
  const { mutate } = useMutation({
    mutationFn: outWithNoOne,
    onSuccess: (ids) => edits.status(ids, putBack),
    onError: (error) => showToast({ message: error.message, onRetry: () => mutate() }),
  });
  return () => mutate();
}
