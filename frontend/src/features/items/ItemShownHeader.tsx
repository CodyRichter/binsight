import { CategoryWord } from "@/components/CategoryWord";
import { PageHeader } from "@/components/PageHeader";
import { since } from "./itemSince";
import type { Item } from "./useItems";

/** An item page's header for someone who may not change it: no buttons and no More. */
export function ItemShownHeader({ item }: { item: Item }) {
  return (
    <PageHeader
      title={item.name ?? ""}
      untitled="Unnamed"
      since={since(item)}
      status={{ status: item.status, outWith: item.out_with ?? undefined }}
      counts={item.quantity > 1 ? [`Quantity ${item.quantity}`] : undefined}
      category={item.category && <CategoryWord category={item.category} />}
    />
  );
}
