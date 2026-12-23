import type { ReactNode } from "react";
import { ItemRow } from "@/components/ItemRow";
import type { Mark } from "@/components/markedText";
import { useAccess } from "@/lib/api/useAccess";
import { putBack, taken, type NewStatus } from "./newStatus";
import { pathSegments } from "./pathSegments";
import type { RowSelect } from "./useItemSelection";
import type { Item } from "./useItems";
import { useShownQuantity } from "./useShownQuantity";
import { useStatusChange } from "./useStatusChange";

interface ItemListRowProps {
  item: Item;
  showPath: boolean;
  marks?: Mark[];
  /** Since when it has had its status, as a view of items that are out or archived shows. */
  since?: string;
  select?: RowSelect;
  /** In place of Take or Put back, where a list is about doing something else. */
  action?: ReactNode;
  /** In place of the name while it is being typed. */
  nameField?: ReactNode;
}

/** The row's one button: Take in its place, Put back while away, nothing once archived. */
function placeAction(status: Item["status"], change: (to: NewStatus) => void) {
  if (status === "in_place") return { onTake: () => change(taken) };
  if (status === "out" || status === "missing") return { onPutBack: () => change(putBack) };
  return {};
}

/** An item in a list, taken, put back or counted on screen at once wherever the list came from. */
export function ItemListRow(props: ItemListRowProps) {
  const { item, showPath, marks, since, select, action, nameField } = props;
  const { canEdit } = useAccess();
  const { act, changing } = useStatusChange();
  const [quantity, changeQuantity] = useShownQuantity(item);
  const { status, out_with } = changing ?? item;
  const changes = canEdit && {
    onQuantityChange: changeQuantity,
    ...(action ? { action } : placeAction(status, (to) => act(item, to))),
  };
  return (
    <ItemRow
      name={item.name}
      to={`/items/${item.id}`}
      path={showPath ? pathSegments(item.path) : undefined}
      photoUrl={item.photo_url ?? undefined}
      status={status}
      outWith={out_with ?? undefined}
      since={changing ? undefined : since}
      quantity={quantity}
      marks={marks}
      select={select}
      nameField={nameField}
      {...changes}
    />
  );
}
