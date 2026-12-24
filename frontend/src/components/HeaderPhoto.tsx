import { Photo } from "./Photo";
import classes from "./HeaderPhoto.module.css";

interface HeaderPhotoProps {
  photoUrl: string;
  /** Opens it at its whole size. */
  onView: () => void;
}

/** What a page is about, as a small photo across from its name. */
export function HeaderPhoto({ photoUrl, onView }: HeaderPhotoProps) {
  return (
    <button type="button" className={classes.photo} aria-label="View photo" onClick={onView}>
      <Photo photoUrl={photoUrl} size="tile" />
    </button>
  );
}
