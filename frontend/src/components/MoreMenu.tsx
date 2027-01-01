import { Menu } from "@mantine/core";
import { IconDotsVertical } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { IconButton } from "./IconButton";

/** A page's last button, holding what is done to its subject less often. */
export function MoreMenu({ children }: { children: ReactNode }) {
  return (
    <Menu position="bottom-start">
      <Menu.Target>
        <IconButton variant="default" label="More">
          <IconDotsVertical aria-hidden />
        </IconButton>
      </Menu.Target>
      <Menu.Dropdown>{children}</Menu.Dropdown>
    </Menu>
  );
}
