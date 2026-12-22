import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { PhotoView } from "@/components/PhotoView";
import { since } from "./itemSince";
import { pathSegments } from "./pathSegments";
import type { Item } from "./useItems";

/** An item page's header for someone who may not change it: no buttons and no More. */
export function ItemShownHeader({ item }: { item: Item }) {
  const [viewingPhoto, setViewingPhoto] = useState(false);
  const photoUrl = item.photo_url ?? undefined;
  return (
    <>
      <PageHeader
        title={item.name ?? ""}
        untitled="Unnamed"
        parents={pathSegments(item.path)}
        pathUnderTitle
        thumbnail={{
          photoUrl,
          action: photoUrl
            ? { label: "View photo", onClick: () => setViewingPhoto(true) }
            : undefined,
        }}
        since={since(item)}
        status={{ status: item.status, outWith: item.out_with ?? undefined }}
        counts={item.quantity > 1 ? [`Quantity ${item.quantity}`] : undefined}
      />
      <PhotoView
        photoUrl={viewingPhoto ? photoUrl : undefined}
        title={item.name || "Unnamed"}
        onClose={() => setViewingPhoto(false)}
      />
    </>
  );
}
