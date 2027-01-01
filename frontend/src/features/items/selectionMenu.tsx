import { Menu } from "@mantine/core";
import {
  IconArchive,
  IconCategory,
  IconDotsVertical,
  IconPackageImport,
  IconTag,
  IconTrash,
  IconUserShare,
  IconZoomQuestion,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import { IconButton } from "@/components/IconButton";

interface SelectionChoices {
  /** Given when some of the selection is away and some is not, so the bar's button is Take out. */
  onPutBack?: () => void;
  /** More than one item is selected. */
  several: boolean;
  onLend: () => void;
  onMissing: () => void;
  onRetire: () => void;
  onTag: () => void;
  onCategory: () => void;
  onDelete: () => void;
}

function statusItems(choices: SelectionChoices): ReactNode {
  const { onPutBack, several, onLend, onMissing, onRetire } = choices;
  const icon = { "aria-hidden": true, size: 20 } as const;
  return (
    <>
      {onPutBack && (
        <Menu.Item leftSection={<IconPackageImport {...icon} />} onClick={onPutBack}>
          Put back
        </Menu.Item>
      )}
      <Menu.Item leftSection={<IconUserShare {...icon} />} onClick={onLend}>
        Lend to…
      </Menu.Item>
      <Menu.Item leftSection={<IconZoomQuestion {...icon} />} onClick={onMissing}>
        Mark as missing
      </Menu.Item>
      <Menu.Item leftSection={<IconArchive {...icon} />} onClick={onRetire}>
        {several ? "No longer own them…" : "No longer own it…"}
      </Menu.Item>
    </>
  );
}

/** The selection bar's More menu: where the items are, how they are sorted, then Delete. */
export function selectionMenu(choices: SelectionChoices): ReactNode {
  const icon = { "aria-hidden": true, size: 20 } as const;
  return (
    <Menu position="top-end">
      <Menu.Target>
        <IconButton variant="default" label="More">
          <IconDotsVertical aria-hidden />
        </IconButton>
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
