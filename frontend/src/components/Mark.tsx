import type { ReactNode } from "react";
import type { PhotoSource } from "@/lib/api/photoAddress";
import classes from "./Mark.module.css";
import { Photo } from "./Photo";

interface MarkProps {
  /** A person's first letter, or an icon. */
  children: ReactNode;
  /** Shown in place of the letter. */
  photo?: PhotoSource;
  large?: boolean;
}

/** Stands for a person, a credential or a device, beside its name. */
export function Mark({ children, photo, large }: MarkProps) {
  return (
    <span aria-hidden className={classes.mark} data-large={large || undefined}>
      {photo ? (
        <Photo
          key={photo.url}
          className={classes.photo}
          photo={photo}
          size={large ? "tile" : "row"}
        />
      ) : (
        children
      )}
    </span>
  );
}
