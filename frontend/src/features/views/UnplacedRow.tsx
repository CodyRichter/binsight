import { Button } from "@mantine/core";
import { ButtonRow } from "@/components/ButtonRow";
import { ItemRow } from "@/components/ItemRow";
import { timeAgo } from "@/components/timeAgo";
import { ItemMoveButton, useMoveItem, type RowSelect } from "@/features/items";
import type { Location } from "@/features/locations";
import { useAccess } from "@/lib/api/useAccess";
import type { ViewItem } from "./useViews";

interface UnplacedRowProps {
  item: ViewItem;
  /** Where something was last moved to, offered first. */
  lastPlace?: Location;
  select?: RowSelect;
}

/** An item with no location, moved to the last place used in one tap, or anywhere else. */
export function UnplacedRow({ item, lastPlace, select }: UnplacedRowProps) {
  const { canEdit } = useAccess();
  const { move, moving } = useMoveItem();
  if (moving) return null;
  return (
    <ItemRow
      name={item.name}
      to={`/items/${item.id}`}
      photo={item.photo ?? undefined}
      status={item.status}
      outWith={item.out_with ?? undefined}
      reason={`Added ${timeAgo(new Date(item.created_at))}`}
      quantity={item.quantity}
      select={select}
      wideAction={
        canEdit && (
          <ButtonRow slim>
            {lastPlace && (
              <Button onClick={() => move(item, lastPlace)}>Move to {lastPlace.name}</Button>
            )}
            <ItemMoveButton
              item={item}
              word={lastPlace ? "Elsewhere" : "Move"}
              onMove={(place) => move(item, place)}
            />
          </ButtonRow>
        )
      }
    />
  );
}
