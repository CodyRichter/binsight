import { useState } from "react";
import { photoAddress, type PhotoSize } from "@/lib/api/photoAddress";
import { rememberPhotoShape } from "@/lib/photoShapes";
import classes from "./Photo.module.css";

interface PhotoProps {
  photoUrl: string;
  size: PhotoSize;
  className?: string;
  /** Once it has been read, with its width over its height. */
  onRead?: (shape: number) => void;
  /** Once it has been read and has faded in. */
  onShown?: () => void;
}

/** A photo at the size it is shown, read once it is near the screen and faded in whole; the name beside it says what it is. */
export function Photo({ photoUrl, size, className, onRead, onShown }: PhotoProps) {
  const [read, setRead] = useState(false);
  return (
    <img
      className={className ? `${classes.photo} ${className}` : classes.photo}
      data-read={read || undefined}
      src={photoAddress(photoUrl, size)}
      alt=""
      loading="lazy"
      decoding="async"
      onLoad={(event) => {
        setRead(true);
        onRead?.(rememberPhotoShape(photoUrl, event.currentTarget));
      }}
      onAnimationEnd={onShown}
    />
  );
}
