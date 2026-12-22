import { useState, type ReactNode } from "react";
import { useAccess } from "@/lib/api/useAccess";
import { ItemSelectionBar } from "./ItemSelectionBar";
import type { Item } from "./useItems";

type Selected = Pick<Item, "id" | "status">;

/** What a row needs to show its select box. */
export interface RowSelect {
  selected: boolean;
  onChange: (selected: boolean) => void;
}

export interface ItemSelection {
  /** Left out for someone who may not change items, so rows show no select box. */
  select?: (item: Selected) => RowSelect;
  /** The selection bar, for the page's frame; undefined while nothing is selected. */
  bar: ReactNode;
}

/** The items selected in one list; `list` names it, so another list starts with none. */
export function useItemSelection(list: string, here: string | null = null): ItemSelection {
  const { canEdit } = useAccess();
  const [selection, setSelection] = useState<{ list: string; items: Selected[] }>({
    list,
    items: [],
  });
  const selected = selection.list === list ? selection.items : [];
  const end = () => setSelection({ list, items: [] });
  const select = (item: Selected): RowSelect => ({
    selected: selected.some((each) => each.id === item.id),
    onChange: (on) =>
      setSelection({
        list,
        items: on ? [...selected, item] : selected.filter((each) => each.id !== item.id),
      }),
  });
  const bar = selected.length > 0 && (
    <ItemSelectionBar selected={selected} here={here} onEnd={end} />
  );
  return { select: canEdit ? select : undefined, bar: bar || undefined };
}
