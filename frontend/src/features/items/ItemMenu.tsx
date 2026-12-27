import { Menu } from "@mantine/core";
import {
  IconArchive,
  IconArrowMerge,
  IconCopy,
  IconLinkOff,
  IconTrash,
  IconUserShare,
  IconZoomQuestion,
} from "@tabler/icons-react";
import { isArchived } from "./newStatus";
import { useDeleteItem } from "./useDeleteItem";
import { useDuplicateItem } from "./useItemDuplicates";
import type { Item } from "./useItems";
import { useOwnItemOf } from "./useOwnItem";
import { useStatusChange } from "./useStatusChange";

interface ItemMenuProps {
  item: Item;
  onLend: () => void;
  onRetire: () => void;
  onMerge: () => void;
}

const icon = { "aria-hidden": true, size: 20 } as const;

function StatusEntries({ item, onLend, onRetire }: ItemMenuProps) {
  const changeStatus = useStatusChange().act;
  return (
    <>
      <Menu.Item leftSection={<IconUserShare {...icon} />} onClick={onLend}>
        Lend to…
      </Menu.Item>
      {item.status !== "missing" && (
        <Menu.Item
          leftSection={<IconZoomQuestion {...icon} />}
          onClick={() => changeStatus(item, { status: "missing" })}
        >
          Mark as missing
        </Menu.Item>
      )}
      <Menu.Item leftSection={<IconArchive {...icon} />} onClick={onRetire}>
        No longer own it…
      </Menu.Item>
      <Menu.Divider />
    </>
  );
}

/** What an item page's More menu holds: its status, then its record, then deleting it. */
export function ItemMenu(props: ItemMenuProps) {
  const { item, onMerge } = props;
  const deleteItem = useDeleteItem();
  const duplicate = useDuplicateItem();
  const ownItemOf = useOwnItemOf();
  return (
    <>
      {!isArchived(item) && <StatusEntries {...props} />}
      <Menu.Item leftSection={<IconCopy {...icon} />} onClick={() => duplicate(item)}>
        Duplicate
      </Menu.Item>
      <Menu.Item leftSection={<IconArrowMerge {...icon} />} onClick={onMerge}>
        Merge duplicate…
      </Menu.Item>
      {item.own_item_of && (
        <Menu.Item leftSection={<IconLinkOff {...icon} />} onClick={() => ownItemOf(item, null)}>
          Separate from location
        </Menu.Item>
      )}
      <Menu.Divider />
      <Menu.Item
        color="danger"
        leftSection={<IconTrash {...icon} />}
        onClick={() => deleteItem(item)}
      >
        Delete
      </Menu.Item>
    </>
  );
}
