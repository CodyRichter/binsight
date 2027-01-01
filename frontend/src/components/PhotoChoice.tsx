import { Button } from "@mantine/core";
import { IconPhoto, IconPhotoOff } from "@tabler/icons-react";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { FilePicker } from "./FilePicker";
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
  return (
    <div className={classes.choice}>
      {photo && <Thumbnail photo={photo} large />}
      <div className={classes.buttons}>
        <FilePicker label={inputLabel} accept="image/*" camera onPick={onPhoto}>
          {(choose) => (
            <Button leftSection={<IconPhoto aria-hidden />} onClick={choose}>
              {photo ? "Replace photo" : "Add photo"}
            </Button>
          )}
        </FilePicker>
        {photo && (
          <Button leftSection={<IconPhotoOff aria-hidden />} onClick={() => onPhoto(null)}>
            Remove photo
          </Button>
        )}
      </div>
    </div>
  );
}
