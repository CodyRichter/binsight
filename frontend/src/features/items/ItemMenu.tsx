import { Menu } from "@mantine/core";
import {
  IconArrowMerge,
  IconCopy,
  IconLinkOff,
  IconPaperclip,
  IconTrash,
  IconUserShare,
} from "@tabler/icons-react";
import { isArchived } from "./newStatus";
import { statusChoices } from "./statusChoices";
import { useDeleteItem } from "./useDeleteItem";
import { useDuplicateItem } from "./useItemDuplicates";
import type { Item } from "./useItems";
import { useOwnItemOf } from "./useOwnItem";
import { useStatusChange } from "./useStatusChange";

interface ItemMenuProps {
  item: Item;
  onOutWith: () => void;
  onAttach: () => void;
  onMerge: () => void;
}

/** What an item page's More menu holds: its status, then adding to it, then removing it. */
export function ItemMenu({ item, onOutWith, onAttach, onMerge }: ItemMenuProps) {
  const deleteItem = useDeleteItem();
  const duplicate = useDuplicateItem();
  const ownItemOf = useOwnItemOf();
  const changeStatus = useStatusChange().act;
  const icon = { "aria-hidden": true, size: 20 } as const;
  return (
    <>
      {!isArchived(item) && (
        <>
          <Menu.Item leftSection={<IconUserShare {...icon} />} onClick={onOutWith}>
            Out with…
          </Menu.Item>
          {statusChoices
            .filter(({ status }) => status !== item.status)
            .map(({ status, words, Icon }) => (
              <Menu.Item
                key={status}
                leftSection={<Icon {...icon} />}
                onClick={() => changeStatus(item, { status })}
              >
                {words}
              </Menu.Item>
            ))}
          <Menu.Divider />
        </>
      )}
      <Menu.Item leftSection={<IconPaperclip {...icon} />} onClick={onAttach}>
        Attach…
      </Menu.Item>
      <Menu.Item leftSection={<IconCopy {...icon} />} onClick={() => duplicate(item)}>
        Duplicate
      </Menu.Item>
      {item.own_item_of && (
        <Menu.Item leftSection={<IconLinkOff {...icon} />} onClick={() => ownItemOf(item, null)}>
          Stop tracking as the location
        </Menu.Item>
      )}
      <Menu.Divider />
      <Menu.Item leftSection={<IconArrowMerge {...icon} />} onClick={onMerge}>
        Merge into…
      </Menu.Item>
      <Menu.Item
        color="danger"
        leftSection={<IconTrash {...icon} />}
        onClick={() => deleteItem(item)}
      >
        Delete item
      </Menu.Item>
    </>
  );
}
