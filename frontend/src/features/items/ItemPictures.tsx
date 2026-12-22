import { Stack } from "@mantine/core";
import { useRef, useState } from "react";
import { Attached } from "@/components/Attached";
import { AttachedList } from "@/components/AttachedList";
import { LargePhoto } from "@/components/LargePhoto";
import { PhotoView } from "@/components/PhotoView";
import { useAccess } from "@/lib/api/useAccess";
import { attachmentDetail } from "./attachmentDetail";
import { AttachInput } from "./AttachInput";
import {
  attachmentName,
  useAttach,
  useItemAttachments,
  useRemoveAttachment,
  type Attachment,
} from "./useItemAttachments";
import type { Item } from "./useItems";

function addressOf(attachment: Attachment): string {
  return attachment.file_url ?? attachment.url ?? "";
}

/** An item's photo, large, with its other photos, files and web links beneath. */
export function ItemPictures({ item }: { item: Item }) {
  const attachments = useItemAttachments(item.id, !item.deleted_at).data?.items ?? [];
  const attach = useAttach(item);
  const remove = useRemoveAttachment(item);
  const photoInput = useRef<HTMLInputElement>(null);
  const [viewed, setViewed] = useState<string>();
  const { canEdit } = useAccess();
  const changeable = canEdit && !item.deleted_at;
  const viewedPhoto = attachments.find((each) => each.file_url === viewed);
  const others = attachments.filter(
    (each) => each.kind !== "photo" || each.file_url !== item.photo_url,
  );
  return (
    <Stack gap="sm">
      <LargePhoto
        photoUrl={item.photo_url ?? undefined}
        onView={() => setViewed(item.photo_url ?? undefined)}
        onAdd={changeable ? () => photoInput.current?.click() : undefined}
      />
      {others.length > 0 && (
        <AttachedList>
          {others.map((each) => (
            <Attached
              key={each.id}
              kind={each.kind}
              name={attachmentName(each)}
              detail={attachmentDetail(each)}
              href={addressOf(each)}
              pdf={each.content_type === "application/pdf"}
              onView={() => setViewed(addressOf(each))}
              onRemove={changeable ? () => remove(each) : undefined}
            />
          ))}
        </AttachedList>
      )}
      <AttachInput kind="photo" inputRef={photoInput} onAttach={attach} />
      <PhotoView
        photoUrl={viewed}
        title={item.name || "Unnamed"}
        onClose={() => setViewed(undefined)}
        onRemove={
          changeable && viewedPhoto
            ? () => {
                setViewed(undefined);
                remove(viewedPhoto);
              }
            : undefined
        }
      />
    </Stack>
  );
}
