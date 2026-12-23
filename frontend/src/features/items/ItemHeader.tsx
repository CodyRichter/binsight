import { Button } from "@mantine/core";
import { IconArrowBackUp } from "@tabler/icons-react";
import { useState } from "react";
import { MoreMenu } from "@/components/MoreMenu";
import { PageHeader } from "@/components/PageHeader";
import { QuantityStepper } from "@/components/QuantityStepper";
import { ItemCategory } from "./ItemCategory";
import { ItemMenu } from "./ItemMenu";
import { ItemMoveButton } from "./ItemMoveButton";
import { since } from "./itemSince";
import { MergeSheet } from "./MergeSheet";
import { isArchived, putBack, taken } from "./newStatus";
import { OutWithQuestion } from "./OutWithQuestion";
import { TakeButton } from "./TakeButton";
import { useRename } from "./useItemChange";
import type { Item } from "./useItems";
import { useMoveItem } from "./useMoveItem";
import { useQuantity } from "./useQuantity";
import { useRestoreItem } from "./useRestoreItem";
import { useStatusChange } from "./useStatusChange";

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
  const { move } = useMoveItem();
  if (item.deleted_at) {
    return (
      <Button leftSection={<IconArrowBackUp aria-hidden />} onClick={() => restore(item)}>
        Restore
      </Button>
    );
  }
  // With nowhere to be taken from or put back to, giving it a home comes first.
  const homeless = !item.home_location_id && !isArchived(item);
  const moveButton = (
    <ItemMoveButton item={item} strong={homeless} onMove={(place) => move(item, place)} />
  );
  return (
    <>
      {homeless && moveButton}
      <TakeButton
        strong={!homeless}
        onTake={item.status === "in_place" ? () => changeStatus(item, taken) : undefined}
        onPutBack={() => changeStatus(item, putBack)}
      />
      {!homeless && moveButton}
      <QuantityStepper named value={item.quantity} onChange={changeQuantity} />
      <MoreButton item={item} />
    </>
  );
}

/** An item page's header: its name, status and category, and the controls that act on it. */
export function ItemHeader({ item }: { item: Item }) {
  const rename = useRename().act;
  return (
    <PageHeader
      title={item.name ?? ""}
      untitled="Unnamed"
      nameInvitation="Add a name"
      onRename={(name) => name && rename(item, name)}
      since={since(item)}
      status={{ status: item.status, outWith: item.out_with ?? undefined }}
      category={item.category && !item.deleted_at && <ItemCategory item={item} />}
      actions={<HeaderControls item={item} />}
    />
  );
}
