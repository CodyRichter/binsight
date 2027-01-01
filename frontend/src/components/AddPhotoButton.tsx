import { UnstyledButton } from "@mantine/core";
import { IconCamera } from "@tabler/icons-react";
import classes from "./AddPhotoButton.module.css";

/** Where an item's large photo would be, a button to take one. */
export function AddPhotoButton({ onAdd }: { onAdd: () => void }) {
  return (
    <UnstyledButton className={classes.add} onClick={onAdd}>
      <IconCamera aria-hidden size={28} />
      Add photo
    </UnstyledButton>
  );
}
