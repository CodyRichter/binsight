import { useState } from "react";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { photoSource, useItemAttachments, type Attachment } from "./useItemAttachments";
import type { Item } from "./useItems";

interface ShownPhoto {
  /** Known before the item's attachments are read. */
  shown?: PhotoSource;
  photo?: Attachment;
  /** Whether it is the main photo. */
  main: boolean;
  /** Whether it is the only one the item has. */
  only: boolean;
  onPick: (photo: Attachment) => void;
}

/** Which of an item's photos its page shows large: the one picked, or else its main one. */
export function useShownPhoto(item: Item): ShownPhoto {
  const attachments = useItemAttachments(item.id, !item.deleted_at).data?.items ?? [];
  const [pickedId, setPickedId] = useState<string>();
  const photos = attachments.filter((each) => each.kind === "photo");
  const main = photos.find((each) => each.file_url === item.photo?.url);
  const photo = photos.find((each) => each.id === pickedId) ?? main;
  return {
    shown: photo ? photoSource(photo) : (item.photo ?? undefined),
    photo,
    main: photo === main,
    only: photos.length === 1,
    onPick: (picked) => setPickedId(picked.id),
  };
}
