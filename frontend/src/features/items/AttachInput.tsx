import type { ChangeEvent, RefObject } from "react";
import type { NewAttachment } from "./useItemAttachments";

interface AttachInputProps {
  kind: "photo" | "file";
  /** Pressed by the button that stands for it. */
  inputRef: RefObject<HTMLInputElement | null>;
  onAttach: (attachment: NewAttachment) => void;
}

const FILE_TYPES = "application/pdf,image/jpeg,image/png,image/webp";

/** The hidden input behind a button that takes a photo or chooses a file. */
export function AttachInput({ kind, inputRef, onAttach }: AttachInputProps) {
  const picked = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (chosen) onAttach(kind === "photo" ? { kind, photo: chosen } : { kind, file: chosen });
  };
  const photo = kind === "photo";
  return (
    <input
      ref={inputRef}
      hidden
      type="file"
      accept={photo ? "image/*" : FILE_TYPES}
      capture={photo ? "environment" : undefined}
      aria-label={photo ? "Photo" : "File"}
      onChange={picked}
    />
  );
}
