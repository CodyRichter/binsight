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

interface OtherAttachmentsProps {
  attachments: Attachment[];
  onView: (address: string) => void;
  onRemove?: (attachment: Attachment) => void;
}

function OtherAttachments({ attachments, onView, onRemove }: OtherAttachmentsProps) {
  if (attachments.length === 0) return null;
  return (
    <AttachedList>
      {attachments.map((each) => (
        <Attached
          key={each.id}
          kind={each.kind}
          name={attachmentName(each)}
          detail={attachmentDetail(each)}
          href={addressOf(each)}
          pdf={each.content_type === "application/pdf"}
          onView={() => onView(addressOf(each))}
          onRemove={onRemove && (() => onRemove(each))}
        />
      ))}
    </AttachedList>
  );
}

interface ItemPicturesProps {
  item: Item;
  /** The one shown large: its own, or that of the location it is. */
  photoUrl: string | null;
}

/** An item's photo, large, with its other photos, files and web links beneath. */
export function ItemPictures({ item, photoUrl: shownUrl }: ItemPicturesProps) {
  const photoUrl = shownUrl ?? undefined;
  const attachments = useItemAttachments(item.id, !item.deleted_at).data?.items ?? [];
  const attach = useAttach(item);
  const remove = useRemoveAttachment(item);
  const photoInput = useRef<HTMLInputElement>(null);
  const [viewed, setViewed] = useState<string>();
  const canEdit = useAccess().canEdit && !item.deleted_at;
  const viewedPhoto = attachments.find((each) => each.file_url === viewed);
  const removeViewed = (photo: Attachment) => {
    setViewed(undefined);
    remove(photo);
  };
  const others = attachments.filter((each) => each.kind !== "photo" || each.file_url !== photoUrl);
  return (
    <Stack gap="sm">
      <LargePhoto
        photoUrl={photoUrl}
        onView={() => setViewed(photoUrl)}
        onAdd={canEdit ? () => photoInput.current?.click() : undefined}
      />
      <OtherAttachments
        attachments={others}
        onView={setViewed}
        onRemove={canEdit ? remove : undefined}
      />
      <AttachInput kind="photo" inputRef={photoInput} onAttach={attach} />
      <PhotoView
        photoUrl={viewed}
        title={item.name || "Unnamed"}
        onClose={() => setViewed(undefined)}
        onRemove={canEdit && viewedPhoto ? () => removeViewed(viewedPhoto) : undefined}
      />
    </Stack>
  );
}
