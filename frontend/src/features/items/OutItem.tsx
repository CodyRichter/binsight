import { OutRow } from "@/components/OutRow";
import { timeAgo } from "@/components/timeAgo";
import { useAccess } from "@/lib/api/useAccess";
import { putBack } from "./newStatus";
import type { Item } from "./useItems";
import { useStatusChange } from "./useStatusChange";

/** An item that is out, on the home page. */
export function OutItem({ item }: { item: Item }) {
  const { canEdit } = useAccess();
  const { act, changing } = useStatusChange();
  if (changing?.status === "in_place") return null;
  return (
    <OutRow
      name={item.name}
      to={`/items/${item.id}`}
      photoUrl={item.photo_url ?? undefined}
      outWith={item.out_with ?? undefined}
      since={item.out_at ? timeAgo(new Date(item.out_at)) : undefined}
      from={item.path
        .map((step) => step.name)
        .reverse()
        .join(", ")}
      onPutBack={canEdit ? () => act(item, putBack) : undefined}
    />
  );
}
