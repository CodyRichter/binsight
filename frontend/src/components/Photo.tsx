import { useState } from "react";
import { photoAddress, type PhotoSize, type PhotoSource } from "@/lib/api/photoAddress";
import { knownPhotoShape, photoShape, rememberPhotoShape } from "@/lib/photoShapes";
import classes from "./Photo.module.css";

interface PhotoProps {
  photo: PhotoSource;
  size: PhotoSize;
  className?: string;
  /** Its width over its height: nearly right from its preview, then exact once it is read. */
  onShape?: (shape: number) => void;
}

type Stage = "waiting" | "previewed" | "fading" | "shown";

/** A photo at the size it is shown, read once it is near the screen and faded in over its preview; the name beside it says what it is. */
export function Photo({ photo, size, className = "", onShape }: PhotoProps) {
  const [stage, setStage] = useState<Stage>("waiting");
  return (
    <span className={`${classes.photo} ${className}`} data-stage={stage}>
      {photo.preview && stage !== "shown" && (
        <img
          className={classes.preview}
          src={photo.preview}
          alt=""
          onLoad={(event) =>
            onShape?.(knownPhotoShape(photo.url) ?? photoShape(event.currentTarget))
          }
          onAnimationStart={() => setStage((now) => (now === "waiting" ? "previewed" : now))}
        />
      )}
      <img
        className={classes.sharp}
        src={photoAddress(photo.url, size)}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={(event) => {
          // One the browser already has comes before its preview shows, so there is nothing to fade.
          setStage((now) => (photo.preview && now === "waiting" ? "shown" : "fading"));
          onShape?.(rememberPhotoShape(photo.url, event.currentTarget));
        }}
        onAnimationEnd={() => setStage("shown")}
      />
    </span>
  );
}
