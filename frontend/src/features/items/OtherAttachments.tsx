import { useState } from "react";
import { Attached } from "@/components/Attached";
import { AttachedList } from "@/components/AttachedList";
import { PhotoView } from "@/components/PhotoView";
import { useAccess } from "@/lib/api/useAccess";
import { attachmentDetail } from "./attachmentDetail";
import {
  attachmentName,
  useItemAttachments,
  useRemoveAttachment,
  type Attachment,
} from "./useItemAttachments";
import type { Item } from "./useItems";

function addressOf(attachment: Attachment): string {
  return attachment.file_url ?? attachment.url ?? "";
}

interface OtherAttachmentsProps {
  item: Item;
  /** Whether the page already shows this one, as its photo. */
  isShown: (attachment: Attachment) => boolean;
}

/** An item's photos, files and web links but the photo its page shows already. */
export function OtherAttachments({ item, isShown }: OtherAttachmentsProps) {
  const attachments = useItemAttachments(item.id, !item.deleted_at).data?.items ?? [];
  const remove = useRemoveAttachment(item);
  const [viewed, setViewed] = useState<Attachment>();
  const canEdit = useAccess().canEdit && !item.deleted_at;
  const others = attachments.filter((each) => !isShown(each));
  if (others.length === 0) return null;
  const removeViewed = (photo: Attachment) => {
    setViewed(undefined);
    remove(photo);
  };
  return (
    <>
      <AttachedList>
        {others.map((each) => (
          <Attached
            key={each.id}
            kind={each.kind}
            name={attachmentName(each)}
            detail={attachmentDetail(each)}
            href={addressOf(each)}
            pdf={each.content_type === "application/pdf"}
            onView={() => setViewed(each)}
            onRemove={canEdit ? () => remove(each) : undefined}
          />
        ))}
      </AttachedList>
      <PhotoView
        photoUrl={viewed && addressOf(viewed)}
        title={item.name || "Unnamed"}
        onClose={() => setViewed(undefined)}
        onRemove={canEdit && viewed ? () => removeViewed(viewed) : undefined}
      />
    </>
  );
}
