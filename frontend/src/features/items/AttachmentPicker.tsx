import type { ReactNode } from "react";
import { FilePicker } from "@/components/FilePicker";
import type { NewAttachment } from "./useItemAttachments";

interface AttachmentPickerProps {
  kind: "photo" | "file";
  onAttach: (attachment: NewAttachment) => void;
  /** The button that takes the photo or chooses the file. */
  children: (choose: () => void) => ReactNode;
}

const fileTypes = "application/pdf,image/jpeg,image/png,image/webp";

/** Attaching a photo from the camera, or a file, from a button. */
export function AttachmentPicker({ kind, onAttach, children }: AttachmentPickerProps) {
  if (kind === "photo") {
    return (
      <FilePicker
        label="Photo"
        accept="image/*"
        camera
        onPick={(photo) => onAttach({ kind, photo })}
      >
        {children}
      </FilePicker>
    );
  }
  return (
    <FilePicker label="File" accept={fileTypes} onPick={(file) => onAttach({ kind, file })}>
      {children}
    </FilePicker>
  );
}
