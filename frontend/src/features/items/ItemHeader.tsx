import { Button } from "@mantine/core";
import { IconArrowBackUp, IconArrowsMove } from "@tabler/icons-react";
import { useContext, useState } from "react";
import { FrameAdditionsContext } from "@/components/frameAdditions";
import { MoreMenu } from "@/components/MoreMenu";
import { PageHeader } from "@/components/PageHeader";
import { QuantityStepper } from "@/components/QuantityStepper";
import { ItemCategory } from "./ItemCategory";
import { ItemMenu } from "./ItemMenu";
import { since } from "./itemSince";
import { MergeSheet } from "./MergeSheet";
import { putBack, taken } from "./newStatus";
import { OutWithQuestion } from "./OutWithQuestion";
import { TakeButton } from "./TakeButton";
import { useRename } from "./useItemChange";
import type { Item } from "./useItems";
import { useMoveItem } from "./useMoveItem";
import { useQuantity } from "./useQuantity";
import { useRestoreItem } from "./useRestoreItem";
import { useStatusChange } from "./useStatusChange";

function MoveButton({ item }: { item: Item }) {
  const { MoveQuestion } = useContext(FrameAdditionsContext);
  const [moving, setMoving] = useState(false);
  const move = useMoveItem();
  if (!MoveQuestion) return null;
  return (
    <MoveQuestion
      target={
        <Button leftSection={<IconArrowsMove aria-hidden />} onClick={() => setMoving(true)}>
          Move
        </Button>
      }
      opened={moving}
      onClose={() => setMoving(false)}
      currentId={item.home_location_id}
      onPick={(place) => move(item, place)}
    />
  );
}

function MoreButton({ item }: { item: Item }) {
  const changeStatus = useStatusChange().act;
  const [asking, setAsking] = useState<"outWith" | "merge">();
  const close = () => setAsking(undefined);
  return (
    <>
      <OutWithQuestion
        target={
          <MoreMenu>
            <ItemMenu
              item={item}
              onOutWith={() => setAsking("outWith")}
              onMerge={() => setAsking("merge")}
            />
          </MoreMenu>
        }
        opened={asking === "outWith"}
        onTake={(outWith) => changeStatus(item, { ...taken, out_with: outWith })}
        onClose={close}
      />
      <MergeSheet opened={asking === "merge"} item={item} onClose={close} />
    </>
  );
}

function HeaderControls({ item }: { item: Item }) {
  const restore = useRestoreItem();
  const changeStatus = useStatusChange().act;
  const changeQuantity = useQuantity(item);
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
        strong
        onTake={item.status === "in_place" ? () => changeStatus(item, taken) : undefined}
        onPutBack={() => changeStatus(item, putBack)}
      />
      <MoveButton item={item} />
      <QuantityStepper named value={item.quantity} onChange={changeQuantity} />
      <MoreButton item={item} />
    </>
  );
}

/** An item page's header: its name, status and category, and the controls that act on it. */
export function ItemHeader({ item }: { item: Item }) {
  const rename = useRename(item);
  return (
    <PageHeader
      title={item.name ?? ""}
      untitled="Unnamed"
      onRename={rename}
      since={since(item)}
      status={{ status: item.status, outWith: item.out_with ?? undefined }}
      category={item.category && !item.deleted_at && <ItemCategory item={item} />}
      actions={<HeaderControls item={item} />}
    />
  );
}
