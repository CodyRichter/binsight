import { IconPackage, IconPackageExport, IconPackageImport } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { IconButton } from "@/components/IconButton";
import { PhotoTile } from "@/components/PhotoTile";
import { QuantityStepper } from "@/components/QuantityStepper";
import { StatusBadge } from "@/components/StatusBadge";
import { useAccess } from "@/lib/api/useAccess";
import { putBack, taken } from "./newStatus";
import { itemName } from "./placeName";
import type { RowSelect } from "./useItemSelection";
import type { Item } from "./useItems";
import { useShownQuantity } from "./useShownQuantity";
import { useStatusChange } from "./useStatusChange";

interface ItemTileProps {
  item: Item;
  /** Where it is within the location whose page it is on; empty when directly in it. */
  where?: string;
  select?: RowSelect;
}

function cornerButton(item: Item, away: boolean, onPress: () => void): ReactNode {
  const verb = away ? "Put back" : "Take out";
  const Icon = away ? IconPackageImport : IconPackageExport;
  return (
    <IconButton
      variant="over-photo"
      label={`${verb} ${itemName(item.name)}`}
      hoverLabel={verb}
      onClick={onPress}
    >
      <Icon aria-hidden size={18} />
    </IconButton>
  );
}

/** An item among a location's tiles, taken or put back from its photo's corner. */
export function ItemTile({ item, where, select }: ItemTileProps) {
  const { canEdit } = useAccess();
  const { act, changing } = useStatusChange();
  const [quantity, changeQuantity] = useShownQuantity(item);
  const { status, out_with } = changing ?? item;
  const away = status !== "in_place";
  const counted = quantity > 1;
  return (
    <PhotoTile
      name={item.name}
      to={`/items/${item.id}`}
      photos={item.photo ? [item.photo] : []}
      icon={<IconPackage aria-hidden size={28} />}
      dimmed={away}
      select={select}
      action={canEdit && cornerButton(item, away, () => act(item, away ? putBack : taken))}
      controls={
        canEdit && counted && <QuantityStepper value={quantity} onChange={changeQuantity} />
      }
    >
      <StatusBadge status={status} outWith={out_with ?? undefined} />
      {!canEdit && counted && <span>×{quantity}</span>}
      {where && <span>{where}</span>}
    </PhotoTile>
  );
}
