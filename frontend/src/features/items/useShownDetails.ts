import { useState } from "react";
import { detailFields, typedValue, type DetailField } from "./detailFields";
import type { Item } from "./useItems";

type Field = DetailField["field"];

/** Which of an item's details Details lists: Notes, those with a value, and those kept this visit. */
export function useShownDetails(item: Item) {
  // Kept though empty: just picked from "Add detail", or cleared since the page opened.
  const [kept, setKept] = useState<ReadonlySet<Field>>(new Set());
  const [added, setAdded] = useState<Field>();
  const keep = (field: Field, keeping: boolean) =>
    setKept((now) => {
      const next = new Set(now);
      if (keeping) next.add(field);
      else next.delete(field);
      return next;
    });
  const [notes, ...others] = detailFields;
  const listed = (detail: DetailField) => typedValue(item, detail) !== "" || kept.has(detail.field);
  return {
    notes,
    shown: others.filter(listed),
    empty: others.filter((detail) => !listed(detail)),
    added,
    add: (detail: DetailField) => {
      keep(detail.field, true);
      setAdded(detail.field);
    },
    /** Editing ended with nothing typed: a cleared value keeps its row, an unused one goes. */
    leftEmpty: (detail: DetailField, hadValue: boolean) => keep(detail.field, hadValue),
  };
}
