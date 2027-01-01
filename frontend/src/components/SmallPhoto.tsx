import { UnstyledButton } from "@mantine/core";
import type { ComponentProps } from "react";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { Photo } from "./Photo";
import classes from "./SmallPhoto.module.css";

interface SmallPhotoProps extends Omit<ComponentProps<"button">, "children"> {
  photo: PhotoSource;
  /** What a screen reader calls it. */
  "aria-label": string;
}

/** A photo as a small button: across from a location's name, or among an item's photos. */
export function SmallPhoto({ photo, className = "", ...button }: SmallPhotoProps) {
  return (
    <UnstyledButton className={`${classes.photo} ${className}`} {...button}>
      <Photo photo={photo} size="tile" />
    </UnstyledButton>
  );
}
