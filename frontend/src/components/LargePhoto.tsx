import { IconCamera } from "@tabler/icons-react";
import { useState } from "react";
import { Photo } from "./Photo";
import classes from "./LargePhoto.module.css";

interface LargePhotoProps {
  photoUrl?: string;
  /** Opens it at its whole size. */
  onView: () => void;
  /** With no photo, a place to add one; left out for someone who may not. */
  onAdd?: () => void;
}

/** What a page is about, as its photo, or a button to add one. */
export function LargePhoto({ photoUrl, onView, onAdd }: LargePhotoProps) {
  const [sharpShown, setSharpShown] = useState(false);
  if (photoUrl) {
    return (
      <button type="button" className={classes.photo} aria-label="View photo" onClick={onView}>
        {!sharpShown && <Photo className={classes.softened} photoUrl={photoUrl} size="row" />}
        <Photo
          className={classes.sharp}
          photoUrl={photoUrl}
          size="page"
          onShown={() => setSharpShown(true)}
        />
      </button>
    );
  }
  if (!onAdd) return null;
  return (
    <button type="button" className={classes.add} onClick={onAdd}>
      <IconCamera aria-hidden size={28} />
      Add photo
    </button>
  );
}
