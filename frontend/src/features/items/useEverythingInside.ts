import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useUndo } from "@/features/history";
import { api } from "@/lib/api/client";
import { showToast } from "@/lib/toast";
import type { components } from "@/types/api.generated";
import { putBack, statusMessage, taken, withStatus, type NewStatus } from "./newStatus";
import { refreshEverything } from "./refreshEverything";
import { itemCount } from "./placeName";
import { useItem, useLocationItems, type Item } from "./useItems";

type Location = components["schemas"]["Location"];
type ItemsStatus = components["schemas"]["ItemsStatus"];
type ItemsChanged = components["schemas"]["ItemsChanged"];

const inPlace = (item: Item) => item.status === "in_place";
// What a person has does not come back with the bin.
const outWithNoOne = (item: Item) => item.status === "out" && !item.out_with;

/** What can be done to these items at once, and how many of them are away. */
function takeOrPutBack(items: Item[], change: (status: NewStatus) => void) {
  return {
    awayCount: items.filter((item) => !inPlace(item)).length,
    allAway: items.length > 0 && !items.some(inPlace),
    onTake: items.some(inPlace) ? () => change(taken) : undefined,
    onPutBack: items.some(outWithNoOne) ? () => change(putBack) : undefined,
  };
}

/** Takes everything in a location, its own item with it, or puts it back; each only when it can. */
export function useEverythingInside(location: Location, enabled: boolean) {
  const queryClient = useQueryClient();
  const undo = useUndo();
  const inside = useLocationItems(location.id, true, enabled).data ?? [];
  const ownItem = useItem(location.own_item_id ?? "", enabled && Boolean(location.own_item_id));
  const { mutate, isPending, variables } = useMutation({
    mutationFn: (change: NewStatus) =>
      api.post<ItemsChanged>("/api/items/bulk/status", {
        location_id: location.id,
        ...change,
      } satisfies ItemsStatus),
    onSuccess: (changed, change) =>
      showToast({
        message: statusMessage(itemCount(changed.items.length), change),
        onUndo: () => undo(changed.history_entry_id),
      }),
    onError: (error, change) =>
      showToast({ message: error.message, onRetry: () => mutate(change) }),
    onSettled: () => refreshEverything(queryClient),
  });
  const everything = ownItem.data ? [...inside, ownItem.data] : inside;
  const concerned = variables?.status === "out" ? inPlace : outWithNoOne;
  const shown = isPending
    ? everything.map((item) => (concerned(item) ? withStatus(item, variables) : item))
    : everything;
  return takeOrPutBack(shown, mutate);
}
