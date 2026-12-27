import { Menu } from "@mantine/core";
import { IconFileText, IconQrcode, IconShieldCheck } from "@tabler/icons-react";
import { Link } from "react-router";
import { useAccess } from "@/lib/api/useAccess";
import { isDivided } from "./newLocationType";
import type { Location } from "./useLocations";

/** The menu entries that open a location's print pages; prices are not for a View account. */
export function PrintPagesMenu({ location }: { location: Location }) {
  const { canEdit } = useAccess();
  return (
    <>
      <Menu.Item
        component={Link}
        to={`/locations/${location.id}/sheet`}
        leftSection={<IconFileText aria-hidden size={20} />}
      >
        Contents sheet
      </Menu.Item>
      {isDivided(location.type) && (
        <Menu.Item
          component={Link}
          to={`/locations/${location.id}/labels`}
          leftSection={<IconQrcode aria-hidden size={20} />}
        >
          Label sheet
        </Menu.Item>
      )}
      {canEdit && (
        <Menu.Item
          component={Link}
          to={`/locations/${location.id}/insurance`}
          leftSection={<IconShieldCheck aria-hidden size={20} />}
        >
          Insurance list
        </Menu.Item>
      )}
    </>
  );
}
