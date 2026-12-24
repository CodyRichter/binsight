import { Button } from "@mantine/core";
import { ButtonRow } from "@/components/ButtonRow";
import { useTouch } from "@/components/useTouch";
import type { ItemSelection } from "@/features/items";
import { useAccess } from "@/lib/api/useAccess";
import { AddLocationButton } from "./AddLocationButton";
import { isDivided } from "./newLocationType";
import { suggestedRooms } from "./suggestedRooms";
import { useLocationTree, type Location } from "./useLocations";

interface InsideControlsProps {
  location: Location;
  /** Whether any items show, so there is something to select. */
  hasItems: boolean;
  /** Whether nothing at all is inside, so adding is what the page needs next. */
  empty: boolean;
  selection: ItemSelection;
  /** Whether there is room for a filled button. */
  roomy: boolean;
}

/** What is done to everything inside a location: picking items, and adding a location. */
export function InsideControls(props: InsideControlsProps) {
  const { location, hasItems, empty, selection, roomy } = props;
  const { canEdit } = useAccess();
  const touch = useTouch();
  const locations = useLocationTree().data ?? [];
  const filled = roomy ? "default" : "quiet";
  return (
    <ButtonRow slim quiet={!roomy}>
      {touch && selection.select && hasItems && (
        <Button variant="quiet" onClick={selection.start}>
          Select
        </Button>
      )}
      {canEdit && isDivided(location.type) && (
        <AddLocationButton
          inside={location}
          variant={empty ? "strong" : filled}
          suggestions={suggestedRooms(locations, location)}
        />
      )}
    </ButtonRow>
  );
}
