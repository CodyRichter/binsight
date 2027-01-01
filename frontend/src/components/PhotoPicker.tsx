import { Button } from "@mantine/core";
import type { ReactNode } from "react";
import { ButtonRow } from "./ButtonRow";
import { FilePicker } from "./FilePicker";
import classes from "./PhotoPicker.module.css";

interface PhotoPickerProps {
  /** The person's mark, which shows the photo once there is one. */
  mark: ReactNode;
  hasPhoto: boolean;
  /** Given the photo picked, or null to take the photo away. */
  onPhoto: (photo: File | null) => void;
}

/** A person's mark with adding, replacing and removing its photo beside it. */
export function PhotoPicker({ mark, hasPhoto, onPhoto }: PhotoPickerProps) {
  return (
    <div className={classes.picker}>
      {mark}
      <ButtonRow slim>
        <FilePicker label="Photo" accept="image/jpeg,image/png,image/webp" onPick={onPhoto}>
          {(choose) => <Button onClick={choose}>{hasPhoto ? "Replace photo" : "Add photo"}</Button>}
        </FilePicker>
        {hasPhoto && <Button onClick={() => onPhoto(null)}>Remove photo</Button>}
      </ButtonRow>
    </div>
  );
}
