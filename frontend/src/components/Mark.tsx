import type { ReactNode } from "react";
import type { PhotoSource } from "@/lib/api/photoAddress";
import classes from "./Mark.module.css";
import { Photo } from "./Photo";

interface MarkProps {
  /** A person's first letter, or an icon. */
  children: ReactNode;
  /** Shown in place of the letter. */
  photo?: PhotoSource;
  /** Large leads a page; small stands in a line of small text; icon stands where an icon would. */
  size?: "icon" | "small" | "large";
}

/** Stands for a person, a credential or a device, beside its name. */
export function Mark({ children, photo, size }: MarkProps) {
  return (
    <span aria-hidden className={classes.mark} data-size={size}>
      {photo ? (
        <Photo
          key={photo.url}
          className={classes.photo}
          photo={photo}
          size={size === "large" ? "tile" : "row"}
        />
      ) : (
        children
      )}
    </span>
  );
}
