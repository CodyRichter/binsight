import { Stack } from "@mantine/core";
import { useRef } from "react";
import { AddPhotoButton } from "@/components/AddPhotoButton";
import { LargePhoto } from "@/components/LargePhoto";
import { useAccess } from "@/lib/api/useAccess";
import { AttachInput } from "./AttachInput";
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
  const photoInput = useRef<HTMLInputElement>(null);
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
      {!shown && canEdit && <AddPhotoButton onAdd={() => photoInput.current?.click()} />}
      <OtherAttachments
        item={item}
        isShown={(each) => each.kind === "photo" && only}
        picking={{ pickedId: photo?.id, onPick }}
      />
      <AttachInput kind="photo" inputRef={photoInput} onAttach={attach} />
    </Stack>
  );
}
