import { IconCamera } from "@tabler/icons-react";
import { FilePicker } from "./FilePicker";
import { IconButton } from "./IconButton";

interface AddByPhotoButtonProps {
  onAddByPhoto: (photo: File) => void;
}

/** The camera at the end of a field that adds items. */
export function AddByPhotoButton({ onAddByPhoto }: AddByPhotoButtonProps) {
  return (
    <FilePicker label="Photo of an item" accept="image/*" camera onPick={onAddByPhoto}>
      {(choose) => (
        <IconButton label="Add by photo" onClick={choose}>
          <IconCamera aria-hidden />
        </IconButton>
      )}
    </FilePicker>
  );
}
