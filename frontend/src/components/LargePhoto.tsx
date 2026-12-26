import { ActionIcon } from "@mantine/core";
import { IconDotsVertical } from "@tabler/icons-react";
import { useState } from "react";
import { knownPhotoShape } from "@/lib/photoShapes";
import { Photo } from "./Photo";
import { PhotoMenu, type PhotoActions } from "./PhotoMenu";
import classes from "./LargePhoto.module.css";

interface LargePhotoProps {
  photoUrl: string;
  /** What the photo is of. */
  name: string;
  actions?: PhotoActions;
}

// Anything taller is shown whole on the fill, or a screwdriver would push the page out of sight.
const tallest = 3 / 4;

/** What a page is about, as its whole photo in its own shape; tapping it opens its menu. */
export function LargePhoto({ photoUrl, name, actions }: LargePhotoProps) {
  const [shape, setShape] = useState(() => knownPhotoShape(photoUrl) ?? tallest);
  const [sharpShown, setSharpShown] = useState(false);
  return (
    <div
      className={classes.photo}
      style={{ "--photo-shape": Math.max(shape, tallest) } as React.CSSProperties}
    >
      {!sharpShown && (
        <Photo className={classes.softened} photoUrl={photoUrl} size="row" onRead={setShape} />
      )}
      <Photo
        className={classes.sharp}
        photoUrl={photoUrl}
        size="page"
        onRead={setShape}
        onShown={() => setSharpShown(true)}
      />
      <PhotoMenu photoUrl={photoUrl} name={name} actions={actions}>
        <ActionIcon variant="over-photo" className={classes.options} aria-label="Photo options">
          <IconDotsVertical aria-hidden size={18} />
        </ActionIcon>
      </PhotoMenu>
    </div>
  );
}
