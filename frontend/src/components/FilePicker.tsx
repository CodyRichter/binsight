import { FileButton } from "@mantine/core";
import { useRef, type ReactNode } from "react";

interface FilePickerProps {
  /** Names the input behind the button: "New photo". */
  label: string;
  accept: string;
  /** Opens a phone's camera at once, rather than offering its photos as well. */
  camera?: boolean;
  onPick: (file: File) => void;
  /** The button, or the menu with a row, that asks for the file. */
  children: (choose: () => void) => ReactNode;
}

/** A file or photo chosen, or taken, from a button. */
export function FilePicker({ label, accept, camera, onPick, children }: FilePickerProps) {
  const reset = useRef<() => void>(null);
  return (
    <FileButton
      accept={accept}
      capture={camera ? "environment" : undefined}
      inputProps={{ "aria-label": label }}
      resetRef={reset}
      onChange={(file) => {
        // Emptied, so that picking the same file again still counts as a change.
        reset.current?.();
        if (file) onPick(file);
      }}
    >
      {({ onClick }) => children(onClick)}
    </FileButton>
  );
}
