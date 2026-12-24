import { useState } from "react";
import { HeaderPhoto } from "@/components/HeaderPhoto";
import { PhotoView } from "@/components/PhotoView";
import type { Location } from "./useLocations";

/** A location's photo, or its own item's, beside its name. */
export function LocationPhoto({ location }: { location: Location }) {
  const [viewing, setViewing] = useState(false);
  const photoUrl = location.picture_url;
  if (!photoUrl) return null;
  return (
    <>
      <HeaderPhoto photoUrl={photoUrl} onView={() => setViewing(true)} />
      <PhotoView
        photoUrl={viewing ? photoUrl : undefined}
        title={location.name}
        onClose={() => setViewing(false)}
      />
    </>
  );
}
