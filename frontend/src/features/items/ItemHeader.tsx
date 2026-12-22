import { Button } from "@mantine/core";
import { IconArrowBackUp, IconArrowsMove, IconCamera } from "@tabler/icons-react";
import { useContext, useRef, useState } from "react";
import { FrameAdditionsContext } from "@/components/frameAdditions";
import { PageHeader } from "@/components/PageHeader";
import { PhotoView } from "@/components/PhotoView";
import { QuantityStepper } from "@/components/QuantityStepper";
import { ItemMenu } from "./ItemMenu";
import { ItemPhotoInput } from "./ItemPhotoInput";
import { MergeSheet } from "./MergeSheet";
import { putBack, taken } from "./newStatus";
import { OutWithSheet } from "./OutWithSheet";
import { pathSegments } from "./pathSegments";
import { TakeButton } from "./TakeButton";
import { useRename } from "./useItemChange";
import { useMoveItem } from "./useMoveItem";
import { useQuantity } from "./useQuantity";
import { useRestoreItem } from "./useRestoreItem";
import { useStatusChange } from "./useStatusChange";
import type { Item } from "./useItems";
import { since } from "./itemSince";

function MoveButton({ item }: { item: Item }) {
  const { MoveSheet } = useContext(FrameAdditionsContext);
  const [moving, setMoving] = useState(false);
  const move = useMoveItem();
  if (!MoveSheet) return null;
  return (
    <>
      <Button leftSection={<IconArrowsMove aria-hidden />} onClick={() => setMoving(true)}>
        Move
      </Button>
      <MoveSheet
        opened={moving}
        onClose={() => setMoving(false)}
        currentId={item.home_location_id}
        onPick={(place) => move(item, place)}
      />
    </>
  );
}

function HeaderButtons({ item }: { item: Item }) {
  const restore = useRestoreItem();
  const changeStatus = useStatusChange().act;
  if (item.deleted_at) {
    return (
      <Button leftSection={<IconArrowBackUp aria-hidden />} onClick={() => restore(item)}>
        Restore
      </Button>
    );
  }
  return (
    <>
      <TakeButton
        onTake={item.status === "in_place" ? () => changeStatus(item, taken) : undefined}
        onPutBack={() => changeStatus(item, putBack)}
      />
      <MoveButton item={item} />
    </>
  );
}

function headerThumbnail(item: Item, onAddPhoto: () => void, onViewPhoto: () => void) {
  const photoUrl = item.photo_url ?? undefined;
  if (photoUrl) return { photoUrl, action: { label: "View photo", onClick: onViewPhoto } };
  if (item.deleted_at) return { photoUrl };
  return { photoUrl, icon: IconCamera, action: { label: "Add photo", onClick: onAddPhoto } };
}

interface ItemHeaderProps {
  item: Item;
  onAttach: () => void;
}

/** An item page's header: its path, name, status, quantity, buttons, and More. */
export function ItemHeader({ item, onAttach }: ItemHeaderProps) {
  const rename = useRename(item);
  const changeQuantity = useQuantity(item);
  const changeStatus = useStatusChange().act;
  const [sheet, setSheet] = useState<"outWith" | "merge">();
  const [viewingPhoto, setViewingPhoto] = useState(false);
  const close = () => setSheet(undefined);
  const photoInput = useRef<HTMLInputElement>(null);
  const deleted = Boolean(item.deleted_at);
  const canAddPhoto = !deleted && !item.photo_url;
  const thumbnail = headerThumbnail(
    item,
    () => photoInput.current?.click(),
    () => setViewingPhoto(true),
  );
  const menu = (
    <ItemMenu
      item={item}
      onOutWith={() => setSheet("outWith")}
      onAttach={onAttach}
      onMerge={() => setSheet("merge")}
    />
  );
  return (
    <>
      <PageHeader
        title={item.name ?? ""}
        untitled="Unnamed"
        onRename={rename}
        parents={pathSegments(item.path)}
        pathUnderTitle
        thumbnail={thumbnail}
        since={since(item)}
        status={{ status: item.status, outWith: item.out_with ?? undefined }}
        quantity={
          deleted ? undefined : <QuantityStepper value={item.quantity} onChange={changeQuantity} />
        }
        actions={<HeaderButtons item={item} />}
        menu={deleted ? undefined : menu}
      />
      {canAddPhoto && <ItemPhotoInput item={item} inputRef={photoInput} />}
      <PhotoView
        photoUrl={viewingPhoto ? thumbnail.photoUrl : undefined}
        title={item.name || "Unnamed"}
        onClose={() => setViewingPhoto(false)}
      />
      <OutWithSheet
        opened={sheet === "outWith"}
        onTake={(outWith) => changeStatus(item, { ...taken, out_with: outWith })}
        onClose={close}
      />
      <MergeSheet opened={sheet === "merge"} item={item} onClose={close} />
    </>
  );
}
