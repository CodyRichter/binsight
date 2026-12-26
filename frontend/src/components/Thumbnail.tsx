import { IconPackage } from "@tabler/icons-react";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { Photo } from "./Photo";
import classes from "./Thumbnail.module.css";

interface ThumbnailProps {
  photo?: PhotoSource;
  large?: boolean;
}

export function Thumbnail({ photo, large = false }: ThumbnailProps) {
  return (
    <span className={classes.thumbnail} data-large={large || undefined}>
      {photo ? (
        <Photo className={classes.photo} photo={photo} size="row" />
      ) : (
        <IconPackage aria-hidden size={24} />
      )}
    </span>
  );
}
