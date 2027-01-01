import { ItemAddRow } from "@/features/items";
import { useAccess } from "@/lib/api/useAccess";
import { AddLocationButton } from "./AddLocationButton";
import { isDivided } from "./newLocationType";
import { suggestedRooms } from "./suggestedRooms";
import { useRefreshLocationTree, type Location } from "./useLocations";

interface InsideAdderProps {
  location: Location;
  locations: Location[];
  /** Whether nothing at all is inside, so adding is what the page needs next. */
  empty: boolean;
}

/** The row that adds to a location: items, and locations where it is mostly divided into others. */
export function InsideAdder({ location, locations, empty }: InsideAdderProps) {
  const { canEdit } = useAccess();
  const refreshTree = useRefreshLocationTree();
  if (!canEdit) return null;
  return (
    <ItemAddRow home={location} onSettled={refreshTree}>
      {isDivided(location.type) && (
        <AddLocationButton
          inside={location}
          variant={empty ? "strong" : "default"}
          suggestions={suggestedRooms(locations, location)}
        />
      )}
    </ItemAddRow>
  );
}
