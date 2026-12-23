import { IconPackage } from "@tabler/icons-react";
import { Photo } from "./Photo";
import classes from "./Thumbnail.module.css";

interface ThumbnailProps {
  photoUrl?: string;
  large?: boolean;
}

export function Thumbnail({ photoUrl, large = false }: ThumbnailProps) {
  return (
    <span className={classes.thumbnail} data-large={large || undefined}>
      {photoUrl ? (
        <Photo className={classes.photo} photoUrl={photoUrl} size="row" />
      ) : (
        <IconPackage aria-hidden size={24} />
      )}
    </span>
  );
}
