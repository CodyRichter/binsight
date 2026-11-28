import { Modal } from "@mantine/core";
import classes from "./PhotoView.module.css";

interface PhotoViewProps {
  /** The photo shown; the view is open while it is set. */
  photoUrl: string | undefined;
  title: string;
  onClose: () => void;
}

/** A photo at its whole size, fitted inside the screen. */
export function PhotoView({ photoUrl, title, onClose }: PhotoViewProps) {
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
    </Modal>
  );
}
