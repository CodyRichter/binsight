import { useState } from "react";
import { HeaderPhoto } from "@/components/HeaderPhoto";
import { LargePhoto } from "@/components/LargePhoto";
import { PhotoView } from "@/components/PhotoView";
import type { Location } from "./useLocations";

interface LocationPhotoProps {
  location: Location;
  /** Above its details, rather than small across from its name. */
  large?: boolean;
}

/** A location's photo, or its own item's, opened at its whole size by tapping it. */
export function LocationPhoto({ location, large }: LocationPhotoProps) {
  const [viewing, setViewing] = useState(false);
  const photoUrl = location.picture_url;
  if (!photoUrl) return null;
  const Shown = large ? LargePhoto : HeaderPhoto;
  return (
    <>
      <Shown photoUrl={photoUrl} onView={() => setViewing(true)} />
      <PhotoView
        photoUrl={viewing ? photoUrl : undefined}
        title={location.name}
        onClose={() => setViewing(false)}
      />
    </>
  );
}
