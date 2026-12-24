import { Stack } from "@mantine/core";
import { useRef, useState } from "react";
import { LargePhoto } from "@/components/LargePhoto";
import { PhotoView } from "@/components/PhotoView";
import { useAccess } from "@/lib/api/useAccess";
import { AttachInput } from "./AttachInput";
import { OtherAttachments } from "./OtherAttachments";
import {
  useAttach,
  useItemAttachments,
  useRemoveAttachment,
  type Attachment,
} from "./useItemAttachments";
import type { Item } from "./useItems";

/** An item's photo, large, with its other photos, files and web links beneath. */
export function ItemPictures({ item }: { item: Item }) {
  const photoUrl = item.photo_url ?? undefined;
  const attachments = useItemAttachments(item.id, !item.deleted_at).data?.items ?? [];
  const attach = useAttach(item);
  const remove = useRemoveAttachment(item);
  const photoInput = useRef<HTMLInputElement>(null);
  const [viewing, setViewing] = useState(false);
  const canEdit = useAccess().canEdit && !item.deleted_at;
  const isShown = (each: Attachment) => each.kind === "photo" && each.file_url === item.photo_url;
  const photo = attachments.find(isShown);
  const removeShown = (shown: Attachment) => {
    setViewing(false);
    remove(shown);
  };
  return (
    <Stack gap="sm">
      <LargePhoto
        photoUrl={photoUrl}
        onView={() => setViewing(true)}
        onAdd={canEdit ? () => photoInput.current?.click() : undefined}
      />
      <OtherAttachments item={item} isShown={isShown} />
      <AttachInput kind="photo" inputRef={photoInput} onAttach={attach} />
      <PhotoView
        photoUrl={viewing ? photoUrl : undefined}
        title={item.name || "Unnamed"}
        onClose={() => setViewing(false)}
        onRemove={canEdit && photo ? () => removeShown(photo) : undefined}
      />
    </Stack>
  );
}
