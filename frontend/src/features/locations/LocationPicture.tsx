import { useState } from "react";
import { LargePhoto } from "@/components/LargePhoto";
import { PhotoView } from "@/components/PhotoView";
import { ItemPictures, useItem } from "@/features/items";
import type { Location } from "./useLocations";

/** A location's photo, with the files of the item it is. */
export function LocationPicture({ location }: { location: Location }) {
  const [viewing, setViewing] = useState(false);
  const ownItem = useItem(location.own_item_id ?? "", location.own_item_id !== null);
  const photoUrl = location.picture_url ?? undefined;
  if (ownItem.data) return <ItemPictures item={ownItem.data} photoUrl={location.picture_url} />;
  return (
    <>
      <LargePhoto photoUrl={photoUrl} onView={() => setViewing(true)} />
      <PhotoView
        photoUrl={viewing ? photoUrl : undefined}
        title={location.name}
        onClose={() => setViewing(false)}
      />
    </>
  );
}
