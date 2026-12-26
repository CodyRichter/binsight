import { useMutation, useQueryClient } from "@tanstack/react-query";
import { itemHistoryKey, useUndo } from "@/features/history";
import { api } from "@/lib/api/client";
import { showToast } from "@/lib/toast";
import type { components } from "@/types/api.generated";
import { itemName } from "./placeName";
import { useItemAction } from "./useItemAction";
import { showQuantity } from "./useQuantity";
import { itemKey, refreshItemLists, type Item } from "./useItems";

export type ItemChanges = components["schemas"]["ItemChanges"];
type ItemUpdated = components["schemas"]["ItemUpdated"];

interface SentChange {
  id: string;
  changes: ItemChanges;
}

const changingKey = ["change-item"] as const;

export function useSendChange() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: changingKey,
    // One at a time: sent together, a tag's removal could be saved before the tag was added.
    scope: { id: "change-item" },
    mutationFn: ({ id, changes }: SentChange) =>
      api.patch<ItemUpdated>(`/api/items/${id}`, changes),
    onSettled: (_answer, _error, { id }) => {
      const waiting = queryClient.isMutating({
        mutationKey: changingKey,
        predicate: ({ state }) => (state.variables as SentChange).id === id,
      });
      // The item already shows its changes still waiting, which the backend does not have yet.
      if (waiting > 1) return;
      void refreshItemLists(queryClient);
      void queryClient.invalidateQueries({ queryKey: itemKey(id) });
      void queryClient.invalidateQueries({ queryKey: itemHistoryKey(id) });
    },
  });
}

/** Raises a likely duplicate's quantity by one instead of adding a second item. */
export function useAddToExisting(): (item: Item) => void {
  const queryClient = useQueryClient();
  const undo = useUndo();
  const { mutateAsync } = useSendChange();
  const addOneMore = (item: Item) => {
    showQuantity(queryClient, item.id, item.quantity + 1);
    // Not mutate's own callbacks: those are dropped when the page is left before the answer.
    void mutateAsync({ id: item.id, changes: { quantity: item.quantity + 1 } }).then(
      (updated) =>
        showToast({
          message: `Added 1 more ${itemName(updated.name)}`,
          onUndo: () => undo(updated.history_entry_id),
        }),
      (error: Error) => {
        showQuantity(queryClient, item.id, item.quantity);
        showToast({ message: error.message, onRetry: () => addOneMore(item) });
      },
    );
  };
  return addOneMore;
}

/** Gives an item its name, shown at once and put back if refused. */
export function useRename() {
  return useItemAction<string>({
    send: (item, name) => api.patch<ItemUpdated>(`/api/items/${item.id}`, { name }),
    shown: (item, name) => ({ ...item, name }),
    message: (_item, name) => `Named ${name}`,
  });
}
