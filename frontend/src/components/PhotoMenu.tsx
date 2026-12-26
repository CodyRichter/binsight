import { Menu } from "@mantine/core";
import {
  IconArrowsMaximize,
  IconDownload,
  IconPhotoCheck,
  IconPhotoEdit,
  IconTrash,
} from "@tabler/icons-react";
import { useRef, type ChangeEvent, type ReactElement } from "react";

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
  const input = useRef<HTMLInputElement>(null);
  const picked = (event: ChangeEvent<HTMLInputElement>) => {
    const photo = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (photo) onReplace?.(photo);
  };
  return (
    <>
      <Menu position="bottom-end">
        <Menu.Target>{children}</Menu.Target>
        <Menu.Dropdown>
          {onReplace && (
            <Menu.Item
              leftSection={<IconPhotoEdit {...icon} />}
              onClick={() => input.current?.click()}
            >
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
      {/* Without capture, a phone offers its photos as well as its camera. */}
      <input
        ref={input}
        hidden
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label="New photo"
        onChange={picked}
      />
    </>
  );
}
