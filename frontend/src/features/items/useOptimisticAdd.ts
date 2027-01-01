import { useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useUndo } from "@/features/history";
import { showToast } from "@/lib/toast";
import { itemActionKey } from "./useItemAction";
import {
  itemListKey,
  itemListsKey,
  refreshItemLists,
  type Destination,
  type Item,
} from "./useItems";

export const addingKey = ["items", "add"] as const;

interface OptimisticAdd<Sent, Answer> {
  home: Destination | null;
  send: (sent: Sent) => Promise<Answer>;
  shown: (sent: Sent) => Item[];
  createdIds: (answer: Answer) => string[];
  told: (answer: Answer) => string;
  /** Once the item on screen has its own id. */
  onCreated?: (answer: Answer, sent: Sent) => void;
  onSettled: () => void;
  afterwards?: () => void;
}

type ListKey = ReturnType<typeof itemListKey>;

function updateLists(
  queryClient: QueryClient,
  lists: ListKey[],
  change: (items: Item[]) => Item[],
) {
  for (const key of lists) {
    queryClient.setQueryData<Item[]>(key, (items) => items && change(items));
  }
}

function replaceIds(items: Item[], shownIds: string[], realIds: string[]): Item[] {
  const byShown = new Map(shownIds.map((shownId, index) => [shownId, realIds[index]]));
  return items.map((item) => {
    const id = byShown.get(item.id);
    return id ? { ...item, id } : item;
  });
}

/** A row on screen at once for each added item, taken back if refused; Undo once added. */
export function useOptimisticAdd<Sent, Answer extends { history_entry_id: string }>(
  options: OptimisticAdd<Sent, Answer>,
): (sent: Sent) => void {
  const queryClient = useQueryClient();
  const undo = useUndo();
  const { home } = options;
  const lists = home ? [itemListKey(home.id, false), itemListKey(home.id, true)] : [];
  const create = useMutation({
    mutationKey: addingKey,
    mutationFn: options.send,
    onMutate: async (sent: Sent) => {
      await queryClient.cancelQueries({ queryKey: itemListsKey });
      const shown = options.shown(sent);
      updateLists(queryClient, lists, (items) => [...items, ...shown]);
      return shown.map((item) => item.id);
    },
    onSuccess: (answer, sent, shownIds) => {
      showToast({ message: options.told(answer), onUndo: () => undo(answer.history_entry_id) });
      const realIds = options.createdIds(answer);
      if (shownIds)
        updateLists(queryClient, lists, (items) => replaceIds(items, shownIds, realIds));
      options.onCreated?.(answer, sent);
    },
    onError: (error, sent, shownIds) => {
      updateLists(queryClient, lists, (items) => items.filter((i) => !shownIds?.includes(i.id)));
      showToast({ message: error.message, onRetry: () => add(sent) });
    },
    onSettled: async () => {
      // Reading the list while another add is on its way would drop that one from the screen.
      if (queryClient.isMutating({ mutationKey: addingKey }) > 1) return;
      // A name on its way would too; once it is saved, everything is read again.
      if (queryClient.isMutating({ mutationKey: itemActionKey }) > 0) return;
      await refreshItemLists(queryClient);
      options.onSettled();
    },
  });
  const add = (sent: Sent) => create.mutate(sent, { onSettled: options.afterwards });
  return add;
}
