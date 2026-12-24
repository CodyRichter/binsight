import { ActionIcon, Button, Menu } from "@mantine/core";
import { IconDotsVertical } from "@tabler/icons-react";
import type { ReactNode } from "react";

interface MoreMenuProps {
  /** Has its word, where the buttons beside it stand as icons over words. */
  worded?: boolean;
  children: ReactNode;
}

/** A page's last button, holding what is done to its subject less often. */
export function MoreMenu({ worded, children }: MoreMenuProps) {
  return (
    <Menu position="bottom-start">
      <Menu.Target>
        {worded ? (
          <Button data-more aria-label="More" leftSection={<IconDotsVertical aria-hidden />}>
            More
          </Button>
        ) : (
          <ActionIcon variant="default" aria-label="More">
            <IconDotsVertical aria-hidden />
          </ActionIcon>
        )}
      </Menu.Target>
      <Menu.Dropdown>{children}</Menu.Dropdown>
    </Menu>
  );
}
