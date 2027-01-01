import { Stack } from "@mantine/core";
import { AddPhotoButton } from "@/components/AddPhotoButton";
import { LargePhoto } from "@/components/LargePhoto";
import { useAccess } from "@/lib/api/useAccess";
import { AttachmentPicker } from "./AttachmentPicker";
import { OtherAttachments } from "./OtherAttachments";
import { useAttach } from "./useItemAttachments";
import { useItemPhotoActions } from "./useItemPhotoActions";
import type { Item } from "./useItems";
import { useShownPhoto } from "./useShownPhoto";

/** An item's photo, large, with all of them to pick from and its files and web links beneath. */
export function ItemPictures({ item }: { item: Item }) {
  const { shown, photo, main, only, onPick } = useShownPhoto(item);
  const attach = useAttach(item);
  const actionsOn = useItemPhotoActions(item, onPick);
  const canEdit = useAccess().canEdit && !item.deleted_at;
  return (
    <Stack gap="sm">
      {shown && (
        <LargePhoto
          key={shown.url}
          photo={shown}
          name={item.name ?? "Unnamed"}
          actions={canEdit && photo ? actionsOn(photo, main) : undefined}
        />
      )}
      {!shown && canEdit && (
        <AttachmentPicker kind="photo" onAttach={attach}>
          {(choose) => <AddPhotoButton onAdd={choose} />}
        </AttachmentPicker>
      )}
      <OtherAttachments
        item={item}
        isShown={(each) => each.kind === "photo" && only}
        picking={{ pickedId: photo?.id, onPick }}
      />
    </Stack>
  );
}
