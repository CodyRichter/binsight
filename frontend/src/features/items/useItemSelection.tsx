import { useState, type ReactNode } from "react";
import { useAccess } from "@/lib/api/useAccess";
import { ItemSelectionBar } from "./ItemSelectionBar";
import type { Item } from "./useItems";

type Selected = Pick<Item, "id" | "status">;

/** What a row or tile needs to show its select box. */
export interface RowSelect {
  selected: boolean;
  /** While something is selected, or Select was tapped, a tile's tap picks it. */
  picking: boolean;
  onChange: (selected: boolean) => void;
}

export interface ItemSelection {
  /** Left out for someone who may not change items, so rows show no select box. */
  select?: (item: Selected) => RowSelect;
  /** Starts picking with nothing selected yet, for a screen where no box shows until then. */
  start: () => void;
  /** The selection bar, for the page's frame; undefined while not picking. */
  bar: ReactNode;
}

/** The items selected in one list; `list` names it, so another list starts with none. */
export function useItemSelection(list: string, here: string | null = null): ItemSelection {
  const { canEdit } = useAccess();
  const [selection, setSelection] = useState<{ list: string; items: Selected[] }>();
  const selected = selection?.list === list ? selection.items : undefined;
  const end = () => setSelection(undefined);
  const select = (item: Selected): RowSelect => ({
    selected: Boolean(selected?.some((each) => each.id === item.id)),
    picking: selected !== undefined,
    onChange: (on) =>
      setSelection((now) => {
        const others = (now?.list === list ? now.items : []).filter((each) => each.id !== item.id);
        const items = on ? [...others, item] : others;
        return items.length > 0 ? { list, items } : undefined;
      }),
  });
  return {
    select: canEdit ? select : undefined,
    start: () => setSelection({ list, items: [] }),
    bar: selected && <ItemSelectionBar selected={selected} here={here} onEnd={end} />,
  };
}
