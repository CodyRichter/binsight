import { Attached } from "@/components/Attached";
import { AttachedList } from "@/components/AttachedList";
import { PhotoMenu } from "@/components/PhotoMenu";
import { SmallPhoto } from "@/components/SmallPhoto";
import { useAccess } from "@/lib/api/useAccess";
import { attachmentDetail } from "./attachmentDetail";
import {
  attachmentName,
  photoSource,
  useItemAttachments,
  useRemoveAttachment,
  type Attachment,
} from "./useItemAttachments";
import { useItemPhotoActions } from "./useItemPhotoActions";
import type { Item } from "./useItems";

interface OtherAttachmentsProps {
  item: Item;
  /** Whether the page already shows this one, as its photo. */
  isShown: (attachment: Attachment) => boolean;
  /** Tapping a photo shows it large; without this it opens the photo's menu. */
  picking?: { pickedId?: string; onPick: (photo: Attachment) => void };
}

/** An item's photos, files and web links but the photo its page shows already. */
export function OtherAttachments({ item, isShown, picking }: OtherAttachmentsProps) {
  const attachments = useItemAttachments(item.id, !item.deleted_at).data?.items ?? [];
  const remove = useRemoveAttachment(item);
  const actionsOn = useItemPhotoActions(item);
  const canEdit = useAccess().canEdit && !item.deleted_at;
  const others = attachments.filter((each) => !isShown(each));
  if (others.length === 0) return null;
  const smallPhoto = (photo: Attachment) => {
    const source = photoSource(photo);
    const name = attachmentName(photo);
    if (picking) {
      const current = photo.id === picking.pickedId || undefined;
      return (
        <SmallPhoto
          photo={source}
          aria-label={name}
          aria-current={current}
          onClick={() => picking.onPick(photo)}
        />
      );
    }
    return (
      <PhotoMenu
        photoUrl={source.url}
        name={item.name ?? "Unnamed"}
        actions={canEdit ? actionsOn(photo, true) : undefined}
      >
        <SmallPhoto photo={source} aria-label={name} />
      </PhotoMenu>
    );
  };
  return (
    <AttachedList>
      {others.map((each) =>
        each.kind === "photo" ? (
          <li key={each.id}>{smallPhoto(each)}</li>
        ) : (
          <Attached
            key={each.id}
            kind={each.kind}
            name={attachmentName(each)}
            detail={attachmentDetail(each)}
            href={each.file_url ?? each.url ?? ""}
            pdf={each.content_type === "application/pdf"}
            onRemove={canEdit ? () => remove(each) : undefined}
          />
        ),
      )}
    </AttachedList>
  );
}
