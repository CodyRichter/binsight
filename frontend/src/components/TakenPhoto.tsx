import { useCallback } from "react";
import classes from "./TakenPhoto.module.css";

/** A photo just taken, small, beside the field that asks for its name. */
export function TakenPhoto({ photo }: { photo: File }) {
  const show = useCallback(
    (image: HTMLImageElement) => {
      const address = URL.createObjectURL(photo);
      image.src = address;
      return () => URL.revokeObjectURL(address);
    },
    [photo],
  );
  return <img ref={show} className={classes.photo} alt="The photo to name" />;
}
