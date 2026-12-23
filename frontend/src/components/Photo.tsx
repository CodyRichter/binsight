import { photoAddress, type PhotoSize } from "@/lib/api/photoAddress";

interface PhotoProps {
  photoUrl: string;
  size: PhotoSize;
  className?: string;
}

/** A photo at the size it is shown, read once it is near the screen; the name beside it says what it is. */
export function Photo({ photoUrl, size, className }: PhotoProps) {
  return (
    <img
      className={className}
      src={photoAddress(photoUrl, size)}
      alt=""
      loading="lazy"
      decoding="async"
    />
  );
}
