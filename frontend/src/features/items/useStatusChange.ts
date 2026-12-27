import { api } from "@/lib/api/client";
import type { components } from "@/types/api.generated";
import { isArchived, statusMessage, withStatus, type NewStatus } from "./newStatus";
import { itemName } from "./placeName";
import { useItemAction } from "./useItemAction";

type ItemsStatus = components["schemas"]["ItemsStatus"];
type ItemsChanged = components["schemas"]["ItemsChanged"];

/** Takes an item, puts it back, marks it missing or retires it. */
export function useStatusChange() {
  return useItemAction<NewStatus>({
    send: (item, change) =>
      api.post<ItemsChanged>("/api/items/bulk/status", {
        item_ids: [item.id],
        ...change,
      } satisfies ItemsStatus),
    shown: withStatus,
    message: (item, change) =>
      isArchived(item) && change.status === "in_place"
        ? `Restored ${itemName(item.name)}`
        : statusMessage(itemName(item.name), change),
  });
}
