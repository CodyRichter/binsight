import { useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useUndo } from "@/features/history";
import { api } from "@/lib/api/client";
import { showToast } from "@/lib/toast";
import type { components } from "@/types/api.generated";
import { statusMessage, type NewStatus } from "./newStatus";
import { itemCount, placeName } from "./placeName";
import { refreshEverything } from "./refreshEverything";
import { itemListsKey, type Destination, type Item } from "./useItems";

type ItemsChanged = components["schemas"]["ItemsChanged"];

interface BulkEdit<Input> {
  path: "move" | "tag" | "category" | "status" | "delete";
  body: (input: Input) => object;
  message: (count: string, input: Input, several: boolean) => string;
  /** Changes the screen before the answer, returning what puts it back. */
  shown?: (queryClient: QueryClient, ids: string[]) => () => void;
}

interface Call<Input> {
  ids: string[];
  input: Input;
}

/** One bulk edit: every item selected changed as one step, with Undo and Retry. */
function useBulkEdit<Input>(
  edit: BulkEdit<Input>,
  onDone: () => void,
): (ids: string[], input: Input) => void {
  const queryClient = useQueryClient();
  const undo = useUndo();
  const { mutate } = useMutation({
    mutationFn: ({ ids, input }: Call<Input>) =>
      api.post<ItemsChanged>(`/api/items/bulk/${edit.path}`, {
        item_ids: ids,
        ...edit.body(input),
      }),
    onMutate: async ({ ids }) => {
      if (!edit.shown) return undefined;
      await queryClient.cancelQueries({ queryKey: itemListsKey });
      return { putBack: edit.shown(queryClient, ids) };
    },
    onSuccess: (changed, { input }) => {
      onDone();
      showToast({
        message: edit.message(itemCount(changed.items.length), input, changed.items.length > 1),
        onUndo: () => undo(changed.history_entry_id),
      });
    },
    onError: (error, call, context) => {
      context?.putBack();
      showToast({ message: error.message, onRetry: () => mutate(call) });
    },
    onSettled: () => refreshEverything(queryClient),
  });
  return (ids, input) => mutate({ ids, input });
}

/** Takes moved or deleted items out of the location lists showing them, before the answer. */
function showMoved(queryClient: QueryClient, ids: string[]) {
  const before = queryClient.getQueriesData<Item[]>({ queryKey: itemListsKey });
  queryClient.setQueriesData<Item[]>({ queryKey: itemListsKey }, (items) =>
    items?.filter((item) => !ids.includes(item.id)),
  );
  return () => before.forEach(([key, items]) => queryClient.setQueryData(key, items));
}

const moving: BulkEdit<Destination> = {
  path: "move",
  body: (place) => ({ location_id: place.id }),
  message: (count, place) => `Moved ${count} to ${placeName(place)}`,
  shown: showMoved,
};

const tagging: BulkEdit<string> = {
  path: "tag",
  body: (tag) => ({ tag }),
  message: (count, tag) => `Tagged ${count} ${tag}`,
};

const categorizing: BulkEdit<string | null> = {
  path: "category",
  body: (category) => ({ category }),
  message: (count, category) =>
    category
      ? `Changed the category of ${count} to ${category}`
      : `Removed the category from ${count}`,
};

const restatusing: BulkEdit<NewStatus> = {
  path: "status",
  body: (change) => change,
  message: statusMessage,
};

const deleting: BulkEdit<null> = {
  path: "delete",
  body: () => ({}),
  message: (count) => `Deleted ${count}`,
  shown: showMoved,
};

/** The bulk edits, each calling onDone once it is stored, so the selection can end. */
export function useBulkEdits(onDone: () => void) {
  return {
    move: useBulkEdit(moving, onDone),
    tag: useBulkEdit(tagging, onDone),
    category: useBulkEdit(categorizing, onDone),
    status: useBulkEdit(restatusing, onDone),
    remove: useBulkEdit(deleting, onDone),
  };
}
