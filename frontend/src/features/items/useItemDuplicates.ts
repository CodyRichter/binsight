import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useUndo } from "@/features/history";
import { api } from "@/lib/api/client";
import { showToast } from "@/lib/toast";
import type { components } from "@/types/api.generated";
import { itemName } from "./placeName";
import { refreshEverything } from "./refreshEverything";
import type { Item } from "./useItems";

type ItemCreated = components["schemas"]["ItemCreated"];
type ItemMerged = components["schemas"]["ItemMerged"];

// Leaving once stored, and toasts in the options, which outlive the page that asked.

/** Adds a copy of an item beside it, then opens the copy, with Undo. */
export function useDuplicateItem(): (item: Item) => void {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const undo = useUndo();
  const { mutate } = useMutation({
    mutationFn: (item: Item) => api.post<ItemCreated>(`/api/items/${item.id}/duplicate`),
    onSuccess: (copy) => {
      void navigate(`/items/${copy.id}`);
      showToast({
        message: `Duplicated ${itemName(copy.name)}`,
        onUndo: () => undo(copy.history_entry_id),
      });
    },
    onError: (error, item) => showToast({ message: error.message, onRetry: () => mutate(item) }),
    onSettled: () => refreshEverything(queryClient),
  });
  return (item) => mutate(item);
}

interface Merge {
  item: Item;
  into: Item;
}

/** Folds an item into another, then opens the one merged into unless staying, with Undo. */
export function useMergeItem(stay = false): (item: Item, into: Item) => void {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const undo = useUndo();
  const { mutate } = useMutation({
    mutationFn: ({ item, into }: Merge) =>
      api.post<ItemMerged>(`/api/items/${item.id}/merge`, { into: into.id }),
    onSuccess: (merged, { item }) => {
      if (!stay) void navigate(`/items/${merged.id}`);
      showToast({
        message: `Merged ${itemName(item.name)} into ${itemName(merged.name)}`,
        onUndo: () => undo(merged.history_entry_id),
      });
    },
    onError: (error, merge) => showToast({ message: error.message, onRetry: () => mutate(merge) }),
    onSettled: () => refreshEverything(queryClient),
  });
  return (item, into) => mutate({ item, into });
}
