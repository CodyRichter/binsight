import { DuplicateSuggestion } from "@/components/DuplicateSuggestion";
import { itemName } from "./placeName";
import { useAddToExisting } from "./useItemChange";
import type { Item } from "./useItems";

interface DuplicateOfferProps {
  existing: Item;
  clearName: () => void;
}

/** Offers "Add to existing" for an item already here with the name being typed. */
export function DuplicateOffer({ existing, clearName }: DuplicateOfferProps) {
  const addToExisting = useAddToExisting();
  return (
    <DuplicateSuggestion
      message={`${itemName(existing.name)} is already here`}
      onAccept={() => {
        clearName();
        addToExisting(existing);
      }}
    />
  );
}
