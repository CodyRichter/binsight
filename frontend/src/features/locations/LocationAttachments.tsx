import { OtherAttachments, useItem } from "@/features/items";
import type { Location } from "./useLocations";

/** The files, web links and other photos of the item a location is. */
export function LocationAttachments({ location }: { location: Location }) {
  const ownItem = useItem(location.own_item_id ?? "", location.own_item_id !== null);
  if (!ownItem.data) return null;
  return (
    <OtherAttachments
      item={ownItem.data}
      isShown={(each) =>
        each.copies_location_photo ||
        (each.kind === "photo" && each.file_url === location.picture_url)
      }
    />
  );
}
