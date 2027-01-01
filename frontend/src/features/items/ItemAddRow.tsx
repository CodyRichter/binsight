import { useState, type ReactNode } from "react";
import { AddRow } from "@/components/AddRow";
import { DuplicateOffer } from "./DuplicateOffer";
import { useAddItem, useAddItems } from "./useAddItem";
import type { Destination } from "./useItems";
import { useDuplicate } from "./useDuplicate";
import { useUnnamedPhoto } from "./useUnnamedPhoto";

interface ItemAddRowProps {
  home: Destination;
  onSettled: () => void;
  /** Beside the field: the button that adds a location. */
  children?: ReactNode;
}

/** The row that adds items to the location whose page it is on. */
export function ItemAddRow({ home, onSettled, children }: ItemAddRowProps) {
  const [typed, setTyped] = useState("");
  const addItem = useAddItem(home, onSettled);
  const addItems = useAddItems(home, onSettled);
  const { add, unnamed } = useUnnamedPhoto(home, onSettled);
  const existing = useDuplicate(home, unnamed ? "" : typed);
  return (
    <AddRow
      onAdd={addItem}
      onAddSeveral={addItems}
      onAddByPhoto={add}
      onNameChange={setTyped}
      unnamed={unnamed}
      suggestion={
        existing && ((clearName) => <DuplicateOffer existing={existing} clearName={clearName} />)
      }
    >
      {children}
    </AddRow>
  );
}
