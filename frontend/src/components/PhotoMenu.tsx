import { Menu } from "@mantine/core";
import {
  IconArrowsMaximize,
  IconDownload,
  IconPhotoCheck,
  IconPhotoEdit,
  IconTrash,
} from "@tabler/icons-react";
import type { ReactElement } from "react";
import { FilePicker } from "./FilePicker";

/** What may be done to a photo; each is left out where it can't be. */
export interface PhotoActions {
  onReplace?: (photo: File) => void;
  onUseAsMain?: () => void;
  onRemove?: () => void;
}

interface PhotoMenuProps {
  photoUrl: string;
  /** What the photo is of, which names a download. */
  name: string;
  actions?: PhotoActions;
  /** The button it opens under. */
  children: ReactElement;
}

const icon = { "aria-hidden": true, size: 20 } as const;

/** What tapping a photo offers: changing it, seeing or keeping the whole of it, removing it. */
export function PhotoMenu({ photoUrl, name, actions = {}, children }: PhotoMenuProps) {
  const { onReplace, onUseAsMain, onRemove } = actions;
  return (
    // Around the menu even while nothing can be replaced, since adding it later would close the menu.
    <FilePicker
      label="New photo"
      accept="image/jpeg,image/png,image/webp"
      onPick={(photo) => onReplace?.(photo)}
    >
      {(choosePhoto) => (
        <Menu position="bottom-end">
          <Menu.Target>{children}</Menu.Target>
          <Menu.Dropdown>
            {onReplace && (
              <Menu.Item leftSection={<IconPhotoEdit {...icon} />} onClick={choosePhoto}>
                Replace photo
              </Menu.Item>
            )}
            {onUseAsMain && (
              <Menu.Item leftSection={<IconPhotoCheck {...icon} />} onClick={onUseAsMain}>
                Use as main photo
              </Menu.Item>
            )}
            {(onReplace || onUseAsMain) && <Menu.Divider />}
            <Menu.Item
              component="a"
              href={photoUrl}
              target="_blank"
              rel="noreferrer"
              leftSection={<IconArrowsMaximize {...icon} />}
            >
              Open full size
            </Menu.Item>
            <Menu.Item
              component="a"
              href={photoUrl}
              download={`${name}.jpg`}
              leftSection={<IconDownload {...icon} />}
            >
              Download photo
            </Menu.Item>
            {onRemove && (
              <>
                <Menu.Divider />
                <Menu.Item color="danger" leftSection={<IconTrash {...icon} />} onClick={onRemove}>
                  Remove photo
                </Menu.Item>
              </>
            )}
          </Menu.Dropdown>
        </Menu>
      )}
    </FilePicker>
  );
}
