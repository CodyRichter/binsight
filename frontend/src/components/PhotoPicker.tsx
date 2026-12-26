import { Button } from "@mantine/core";
import { useRef, type ChangeEvent, type ReactNode } from "react";
import { ButtonRow } from "./ButtonRow";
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
  const input = useRef<HTMLInputElement>(null);
  const picked = (event: ChangeEvent<HTMLInputElement>) => {
    const photo = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (photo) onPhoto(photo);
  };
  return (
    <div className={classes.picker}>
      {mark}
      <ButtonRow slim>
        <Button onClick={() => input.current?.click()}>
          {hasPhoto ? "Replace photo" : "Add photo"}
        </Button>
        {hasPhoto && <Button onClick={() => onPhoto(null)}>Remove photo</Button>}
      </ButtonRow>
      {/* Without capture, a phone offers its photos as well as its camera. */}
      <input
        ref={input}
        hidden
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label="Photo"
        onChange={picked}
      />
    </div>
  );
}
