import { useState } from "react";
import { MoreMenu } from "@/components/MoreMenu";
import { OwnItemSheet } from "@/features/items";
import { AddLocationQuestion } from "./AddLocationQuestion";
import { LocationMenu } from "./LocationMenu";
import { isDivided } from "./newLocationType";
import { PhotoAndIconSheet } from "./PhotoAndIconSheet";
import { RemovalSheet, type Removal } from "./RemovalSheet";
import { useChangeLocation } from "./useLocationChanges";
import { useLocationPhoto } from "./useLocationPhoto";
import { useDeleteLocation } from "./useLocationRemoval";
import type { Location } from "./useLocations";

interface LocationMoreProps {
  location: Location;
  /** Whether locations sit inside it, so deleting it has something to move. */
  hasChildren: boolean;
  onPutBack?: () => void;
}

/** A location's More button, and what its choices ask. */
export function LocationMore({ location, hasChildren, onPutBack }: LocationMoreProps) {
  const [asking, setAsking] = useState<"location" | "picture" | "ownItem" | "removal">();
  const [removal, setRemoval] = useState<Removal>("merge");
  const change = useChangeLocation(location);
  const setPhoto = useLocationPhoto(location);
  const remove = useDeleteLocation(location);
  const close = () => setAsking(undefined);
  const askWhereTo = (kind: Removal) => {
    setRemoval(kind);
    setAsking("removal");
  };
  // An empty location has nothing to put anywhere, so it goes at once; Undo brings it back.
  const empty = location.item_count === 0 && !hasChildren;
  return (
    <>
      <AddLocationQuestion
        target={
          <MoreMenu>
            <LocationMenu
              location={location}
              onPutBack={onPutBack}
              onAddLocation={isDivided(location.type) ? undefined : () => setAsking("location")}
              onPicture={() => setAsking("picture")}
              onUseExisting={() => setAsking("ownItem")}
              onMerge={() => askWhereTo("merge")}
              onDelete={() => (empty ? remove() : askWhereTo("delete"))}
            />
          </MoreMenu>
        }
        fromMenu
        inside={location}
        opened={asking === "location"}
        onClose={close}
      />
      <PhotoAndIconSheet
        opened={asking === "picture"}
        location={location}
        onPick={change}
        onPhoto={setPhoto}
        onClose={close}
      />
      <OwnItemSheet opened={asking === "ownItem"} locationId={location.id} onClose={close} />
      <RemovalSheet
        location={location}
        removal={removal}
        opened={asking === "removal"}
        onClose={close}
      />
    </>
  );
}
