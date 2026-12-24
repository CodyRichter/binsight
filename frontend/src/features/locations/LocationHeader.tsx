import { Button } from "@mantine/core";
import { IconArrowsMove } from "@tabler/icons-react";
import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { TakeButton, useEverythingInside } from "@/features/items";
import { AddLocationButton } from "./AddLocationButton";
import { LabelButton } from "./LabelButton";
import { LocationHome } from "./LocationHome";
import { LocationMore } from "./LocationMore";
import { LocationPhoto } from "./LocationPhoto";
import { MoveQuestion } from "./MoveQuestion";
import { isDivided } from "./newLocationType";
import { suggestedRooms } from "./suggestedRooms";
import { useChangeLocation } from "./useLocationChanges";
import { useLocationTree, type Location } from "./useLocations";
import { useMoveLocation } from "./useMoveLocation";

interface LocationHeaderProps {
  location: Location;
  /** Whether locations sit inside it, so deleting it has something to move. */
  hasChildren: boolean;
}

function MoveButton({ location }: { location: Location }) {
  const [moving, setMoving] = useState(false);
  const move = useMoveLocation(location);
  return (
    <MoveQuestion
      target={
        <Button leftSection={<IconArrowsMove aria-hidden />} onClick={() => setMoving(true)}>
          Move
        </Button>
      }
      opened={moving}
      onClose={() => setMoving(false)}
      currentId={location.parent_id}
      movingId={location.id}
      onPick={move}
    />
  );
}

function AddInsideButton({ location, hasChildren }: LocationHeaderProps) {
  const locations = useLocationTree().data ?? [];
  const empty = location.item_count === 0 && !hasChildren;
  return (
    <AddLocationButton
      inside={location}
      variant={empty ? "strong" : "default"}
      suggestions={suggestedRooms(locations, location)}
    />
  );
}

/** A location page's header: its name and code, and the controls that act on it. */
export function LocationHeader({ location, hasChildren }: LocationHeaderProps) {
  const change = useChangeLocation(location);
  // Only what is carried is taken whole; a room or a shelf stays where it is.
  const carried = location.type === "bin" || location.type === "box";
  const { awayCount, allAway, onTake, onPutBack } = useEverythingInside(location, carried);
  return (
    <PageHeader
      title={location.name}
      onRename={(name) => change({ name })}
      status={awayCount > 0 ? { status: "out", count: allAway ? undefined : awayCount } : undefined}
      code={location.id}
      photo={location.picture_url && <LocationPhoto location={location} />}
      where={<LocationHome location={location} />}
      actions={
        <>
          {carried && <TakeButton strong onTake={onTake} onPutBack={onPutBack} />}
          {isDivided(location.type) && (
            <AddInsideButton location={location} hasChildren={hasChildren} />
          )}
          {/* A site is the top of its tree, so it has nowhere to move to. */}
          {location.parent_id && <MoveButton location={location} />}
          <LabelButton code={location.id} />
          <LocationMore
            location={location}
            hasChildren={hasChildren}
            onPutBack={onTake && onPutBack}
          />
        </>
      }
    />
  );
}
