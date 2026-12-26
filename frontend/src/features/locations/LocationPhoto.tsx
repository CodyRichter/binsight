import { LargePhoto } from "@/components/LargePhoto";
import { PhotoMenu } from "@/components/PhotoMenu";
import { SmallPhoto } from "@/components/SmallPhoto";
import { useAccess } from "@/lib/api/useAccess";
import { useLocationPhoto } from "./useLocationPhoto";
import type { Location } from "./useLocations";

interface LocationPhotoProps {
  location: Location;
  /** Above its details, rather than small across from its name. */
  large?: boolean;
}

/** A location's photo, or its own item's; tapping it opens its menu. */
export function LocationPhoto({ location, large }: LocationPhotoProps) {
  const { canEdit } = useAccess();
  const setPhoto = useLocationPhoto(location);
  const photoUrl = location.picture_url;
  if (!photoUrl) return null;
  const actions = canEdit
    ? {
        onReplace: setPhoto,
        // Its own item's photo belongs to that item, and is removed on the item's page.
        onRemove: location.photo_url ? () => setPhoto(null) : undefined,
      }
    : undefined;
  if (large) {
    return <LargePhoto key={photoUrl} photoUrl={photoUrl} name={location.name} actions={actions} />;
  }
  return (
    <PhotoMenu photoUrl={photoUrl} name={location.name} actions={actions}>
      <SmallPhoto photoUrl={photoUrl} aria-label="Photo options" />
    </PhotoMenu>
  );
}
