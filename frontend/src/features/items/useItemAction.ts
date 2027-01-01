import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useUndo } from "@/features/history";
import { showToast } from "@/lib/toast";
import { refreshEverything } from "./refreshEverything";
import { itemKey, type Item } from "./useItems";

export const itemActionKey = ["items", "act"] as const;

interface ItemAction<Input> {
  send: (item: Item, input: Input) => Promise<{ history_entry_id: string }>;
  /** The item as it will be, shown at once. */
  shown: (item: Item, input: Input) => Item;
  message: (item: Item, input: Input) => string;
}

interface Call<Input> {
  item: Item;
  input: Input;
}

interface ItemActing<Input> {
  act: (item: Item, input: Input) => void;
  /** The item as it will be, until every list has been read again; for a row to show. */
  changing: Item | undefined;
}

/** Changes an item on screen at once, with Undo; a refusal puts it back with Retry. */
export function useItemAction<Input>(action: ItemAction<Input>): ItemActing<Input> {
  const queryClient = useQueryClient();
  const undo = useUndo();
  const { mutate, isPending, variables } = useMutation({
    mutationKey: itemActionKey,
    mutationFn: ({ item, input }: Call<Input>) => action.send(item, input),
    onMutate: ({ item, input }) =>
      queryClient.setQueryData(itemKey(item.id), action.shown(item, input)),
    onSuccess: (changed, { item, input }) =>
      showToast({
        message: action.message(item, input),
        onUndo: () => undo(changed.history_entry_id),
      }),
    onError: (error, call) => {
      queryClient.setQueryData(itemKey(call.item.id), call.item);
      showToast({ message: error.message, onRetry: () => mutate(call) });
    },
    onSettled: () => refreshEverything(queryClient),
  });
  return {
    act: (item, input) => mutate({ item, input }),
    changing: isPending ? action.shown(variables.item, variables.input) : undefined,
  };
}
