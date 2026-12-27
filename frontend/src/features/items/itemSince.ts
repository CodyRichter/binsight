import type { Item } from "./useItems";

/** Since when an item has had the status its page names, or has been deleted. */
export function since(item: Item): { words?: string; at: Date } | undefined {
  if (item.deleted_at) return { words: "Deleted", at: new Date(item.deleted_at) };
  const at = item.status === "out" ? item.out_at : item.retired_at;
  return at ? { at: new Date(at) } : undefined;
}
