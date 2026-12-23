import { ActionIcon, Menu } from "@mantine/core";
import {
  IconCategory,
  IconDotsVertical,
  IconPackageImport,
  IconTag,
  IconTrash,
  IconUserShare,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import type { NewStatus } from "./newStatus";
import { statusChoices } from "./statusChoices";

interface SelectionChoices {
  /** Given when some of the selection is away and some is not, so the bar's button is Take. */
  onPutBack?: () => void;
  onOutWith: () => void;
  onStatus: (change: NewStatus) => void;
  onTag: () => void;
  onCategory: () => void;
  onDelete: () => void;
}

function statusItems({ onPutBack, onOutWith, onStatus }: SelectionChoices): ReactNode {
  const icon = { "aria-hidden": true, size: 20 } as const;
  return (
    <>
      {onPutBack && (
        <Menu.Item leftSection={<IconPackageImport {...icon} />} onClick={onPutBack}>
          Put back
        </Menu.Item>
      )}
      <Menu.Item leftSection={<IconUserShare {...icon} />} onClick={onOutWith}>
        Out with…
      </Menu.Item>
      {statusChoices.map(({ status, words, Icon }) => (
        <Menu.Item
          key={status}
          leftSection={<Icon {...icon} />}
          onClick={() => onStatus({ status })}
        >
          {words}
        </Menu.Item>
      ))}
    </>
  );
}

/** The selection bar's More menu: where the items are, how they are sorted, then Delete. */
export function selectionMenu(choices: SelectionChoices): ReactNode {
  const icon = { "aria-hidden": true, size: 20 } as const;
  return (
    <Menu position="top-end">
      <Menu.Target>
        <ActionIcon variant="default" aria-label="More">
          <IconDotsVertical aria-hidden />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        {statusItems(choices)}
        <Menu.Divider />
        <Menu.Item leftSection={<IconTag {...icon} />} onClick={choices.onTag}>
          Add tag…
        </Menu.Item>
        <Menu.Item leftSection={<IconCategory {...icon} />} onClick={choices.onCategory}>
          Change category…
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item color="danger" leftSection={<IconTrash {...icon} />} onClick={choices.onDelete}>
          Delete
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
