import { Button, Modal } from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import classes from "./PhotoView.module.css";

interface PhotoViewProps {
  /** The photo shown; the view is open while it is set. */
  photoUrl: string | undefined;
  title: string;
  onClose: () => void;
  /** Left out for someone who may not change what it shows. */
  onRemove?: () => void;
}

/** A photo at its whole size, fitted inside the screen. */
export function PhotoView({ photoUrl, title, onClose, onRemove }: PhotoViewProps) {
  return (
    <Modal
      opened={Boolean(photoUrl)}
      onClose={onClose}
      title={title}
      size="auto"
      centered
      classNames={{ body: classes.body }}
    >
      <img className={classes.photo} src={photoUrl} alt={title} />
      {onRemove && (
        <div className={classes.buttons}>
          <Button variant="quiet" leftSection={<IconTrash aria-hidden />} onClick={onRemove}>
            Remove photo
          </Button>
        </div>
      )}
    </Modal>
  );
}
