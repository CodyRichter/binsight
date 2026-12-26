import type { ComponentProps } from "react";
import { Photo } from "./Photo";
import classes from "./SmallPhoto.module.css";

interface SmallPhotoProps extends Omit<ComponentProps<"button">, "children"> {
  photoUrl: string;
  /** What a screen reader calls it. */
  "aria-label": string;
}

/** A photo as a small button: across from a location's name, or among an item's photos. */
export function SmallPhoto({ photoUrl, className = "", ...button }: SmallPhotoProps) {
  return (
    <button type="button" className={`${classes.photo} ${className}`} {...button}>
      <Photo photoUrl={photoUrl} size="tile" />
    </button>
  );
}
