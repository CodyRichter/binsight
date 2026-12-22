import { useState } from "react";
import { AddTile } from "@/components/AddTile";
import { DuplicateOffer } from "./DuplicateOffer";
import { useAddByPhoto } from "./useAddByPhoto";
import { useAddItem, useAddItems } from "./useAddItem";
import type { Destination } from "./useItems";

interface ItemAddTileProps {
  home: Destination;
  onSettled: () => void;
}

/** The tile that adds items to the location whose page it is on. */
export function ItemAddTile({ home, onSettled }: ItemAddTileProps) {
  const [typed, setTyped] = useState("");
  const addItem = useAddItem(home, onSettled);
  const addItems = useAddItems(home, onSettled);
  const addByPhoto = useAddByPhoto(home, onSettled);
  return (
    <AddTile
      onAdd={addItem}
      onAddSeveral={addItems}
      onAddByPhoto={addByPhoto}
      onNameChange={setTyped}
      suggestion={(clearName) => <DuplicateOffer home={home} typed={typed} clearName={clearName} />}
    />
  );
}
