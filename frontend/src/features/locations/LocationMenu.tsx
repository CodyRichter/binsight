import { Menu } from "@mantine/core";
import {
  IconArmchair,
  IconArrowMerge,
  IconArrowRight,
  IconListSearch,
  IconPackageImport,
  IconPhoto,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import { Link } from "react-router";
import { useMakeOwnItem } from "@/features/items";
import { PrintPagesMenu } from "./PrintPagesMenu";
import type { Location } from "./useLocations";

interface LocationMenuProps {
  location: Location;
  /** Given when some things inside are out and some are not, so the header's button is Take. */
  onPutBack?: () => void;
  /** Left out on a site, whose header has it as a button. */
  onAddLocation?: () => void;
  onPicture: () => void;
  onUseExisting: () => void;
  onMerge: () => void;
  onDelete: () => void;
}

const icon = { "aria-hidden": true, size: 20 } as const;

function OwnItemEntries({ location, onUseExisting }: LocationMenuProps) {
  const track = useMakeOwnItem(location.id);
  if (location.own_item_id) {
    return (
      <Menu.Item
        component={Link}
        to={`/items/${location.own_item_id}`}
        leftSection={<IconArrowRight {...icon} />}
      >
        Open item
      </Menu.Item>
    );
  }
  return (
    <>
      <Menu.Item leftSection={<IconArmchair {...icon} />} onClick={track}>
        Track as an item
      </Menu.Item>
      <Menu.Item leftSection={<IconListSearch {...icon} />} onClick={onUseExisting}>
        Use an existing item…
      </Menu.Item>
    </>
  );
}

/** What a location's More menu holds: its contents, print pages, its look, then removing it. */
export function LocationMenu(props: LocationMenuProps) {
  const { location, onPutBack, onAddLocation, onPicture, onMerge, onDelete } = props;
  return (
    <>
      {onPutBack && (
        <Menu.Item leftSection={<IconPackageImport {...icon} />} onClick={onPutBack}>
          Put everything back
        </Menu.Item>
      )}
      {onAddLocation && (
        <Menu.Item leftSection={<IconPlus {...icon} />} onClick={onAddLocation}>
          Add location
        </Menu.Item>
      )}
      {(onPutBack || onAddLocation) && <Menu.Divider />}
      <PrintPagesMenu location={location} />
      <Menu.Divider />
      <Menu.Item leftSection={<IconPhoto {...icon} />} onClick={onPicture}>
        Photo and icon…
      </Menu.Item>
      <OwnItemEntries {...props} />
      <Menu.Divider />
      <Menu.Item leftSection={<IconArrowMerge {...icon} />} onClick={onMerge}>
        Merge into…
      </Menu.Item>
      <Menu.Item color="danger" leftSection={<IconTrash {...icon} />} onClick={onDelete}>
        Delete location
      </Menu.Item>
    </>
  );
}
