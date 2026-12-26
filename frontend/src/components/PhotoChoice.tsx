import { Button } from "@mantine/core";
import { IconPhoto, IconPhotoOff } from "@tabler/icons-react";
import { useRef, type ChangeEvent } from "react";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { Thumbnail } from "./Thumbnail";
import classes from "./PhotoChoice.module.css";

interface PhotoChoiceProps {
  photo?: PhotoSource;
  /** Names the file input, which the camera or file picker fills. */
  inputLabel: string;
  /** Given the photo taken or chosen, or null to take the photo away. */
  onPhoto: (photo: File | null) => void;
}

/** Adding a photo, or the photo shown with Replace and Remove beside it. */
export function PhotoChoice({ photo, inputLabel, onPhoto }: PhotoChoiceProps) {
  const input = useRef<HTMLInputElement>(null);
  const taken = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (file) onPhoto(file);
  };
  return (
    <div className={classes.choice}>
      {photo && <Thumbnail photo={photo} large />}
      <div className={classes.buttons}>
        <Button leftSection={<IconPhoto aria-hidden />} onClick={() => input.current?.click()}>
          {photo ? "Replace photo" : "Add photo"}
        </Button>
        {photo && (
          <Button leftSection={<IconPhotoOff aria-hidden />} onClick={() => onPhoto(null)}>
            Remove photo
          </Button>
        )}
      </div>
      <input
        ref={input}
        hidden
        type="file"
        accept="image/*"
        capture="environment"
        aria-label={inputLabel}
        onChange={taken}
      />
    </div>
  );
}
