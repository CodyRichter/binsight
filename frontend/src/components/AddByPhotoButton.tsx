import { ActionIcon } from "@mantine/core";
import { IconCamera } from "@tabler/icons-react";
import { useRef, type ChangeEvent } from "react";
import classes from "./AddByPhotoButton.module.css";

interface AddByPhotoButtonProps {
  onAddByPhoto: (photo: File) => void;
  /** The size of a photo tile, where the new item's photo will be. */
  tile?: boolean;
}

export function AddByPhotoButton({ onAddByPhoto, tile }: AddByPhotoButtonProps) {
  const photoInput = useRef<HTMLInputElement>(null);
  const openCamera = () => photoInput.current?.click();

  function addPhoto(event: ChangeEvent<HTMLInputElement>) {
    const photo = event.currentTarget.files?.[0];
    if (photo) onAddByPhoto(photo);
    event.currentTarget.value = "";
  }

  return (
    <>
      {tile ? (
        <button
          type="button"
          className={classes.tile}
          aria-label="Add by photo"
          onClick={openCamera}
        >
          <IconCamera aria-hidden size={28} />
        </button>
      ) : (
        <ActionIcon aria-label="Add by photo" onClick={openCamera}>
          <IconCamera aria-hidden />
        </ActionIcon>
      )}
      <input
        ref={photoInput}
        hidden
        type="file"
        accept="image/*"
        capture="environment"
        tabIndex={-1}
        aria-hidden
        onChange={addPhoto}
      />
    </>
  );
}
