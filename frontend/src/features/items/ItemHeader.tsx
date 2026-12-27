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
import { LendQuestion } from "./LendQuestion";
import { MergeSheet } from "./MergeSheet";
import { isArchived, putBack, taken } from "./newStatus";
import { RetireQuestion } from "./RetireQuestion";
import { TakeButton } from "./TakeButton";
import { useRename } from "./useItemChange";
import type { Item } from "./useItems";
import { useMoveItem } from "./useMoveItem";
import { useQuantity } from "./useQuantity";
import { useRestoreItem } from "./useRestoreItem";
import { useStatusChange } from "./useStatusChange";

function MoreButton({ item }: { item: Item }) {
  const changeStatus = useStatusChange().act;
  const [asking, setAsking] = useState<"lend" | "retire" | "merge">();
  const close = () => setAsking(undefined);
  const menu = (
    <MoreMenu>
      <ItemMenu
        item={item}
        onLend={() => setAsking("lend")}
        onRetire={() => setAsking("retire")}
        onMerge={() => setAsking("merge")}
      />
    </MoreMenu>
  );
  return (
    <>
      <LendQuestion
        target={
          <RetireQuestion
            target={menu}
            opened={asking === "retire"}
            onPick={(change) => changeStatus(item, change)}
            onClose={close}
          />
        }
        opened={asking === "lend"}
        onLend={(name) => changeStatus(item, { ...taken, out_with: name })}
        onClose={close}
      />
      <MergeSheet opened={asking === "merge"} item={item} onClose={close} />
    </>
  );
}

/** For an item deleted or archived: bringing it back, before anything else can be done to it. */
function RestoreControls({ item }: { item: Item }) {
  const undelete = useRestoreItem();
  const changeStatus = useStatusChange().act;
  const restore = () => (item.deleted_at ? undelete(item) : changeStatus(item, putBack));
  return (
    <>
      <Button leftSection={<IconArrowBackUp aria-hidden />} onClick={restore}>
        Restore
      </Button>
      {!item.deleted_at && <MoreButton item={item} />}
    </>
  );
}

function HeaderControls({ item }: { item: Item }) {
  const changeStatus = useStatusChange().act;
  const changeQuantity = useQuantity(item);
  const { move } = useMoveItem();
  // With nowhere to be taken from or put back to, giving it a home comes first.
  const homeless = !item.home_location_id;
  const moveButton = (
    <ItemMoveButton item={item} strong={homeless} onMove={(place) => move(item, place)} />
  );
  return (
    <>
      {homeless && moveButton}
      <TakeButton
        strongPutBack={!homeless}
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
  const archived = isArchived(item);
  const Controls = item.deleted_at || archived ? RestoreControls : HeaderControls;
  return (
    <PageHeader
      title={item.name ?? ""}
      untitled="Unnamed"
      nameInvitation="Add a name"
      onRename={(name) => name && rename(item, name)}
      since={since(item)}
      status={{ status: item.status, outWith: item.out_with ?? undefined }}
      counts={archived && item.quantity > 1 ? [`Quantity ${item.quantity}`] : undefined}
      category={item.category && !item.deleted_at && <ItemCategory item={item} />}
      actions={<Controls item={item} />}
    />
  );
}
