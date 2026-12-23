import { Button, Textarea, TextInput } from "@mantine/core";
import { useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from "react";
import { AddByPhotoButton } from "./AddByPhotoButton";
import { ButtonRow } from "./ButtonRow";
import { countWords } from "./countWords";
import { namesIn } from "./namesIn";
import classes from "./AddTile.module.css";

interface AddTileProps {
  onAdd: (name: string) => void;
  onAddSeveral: (names: string[]) => void;
  onAddByPhoto: (photo: File) => void;
  onNameChange: (name: string) => void;
  /** Under the field, such as an item already here with the name being typed. */
  suggestion?: (clearName: () => void) => ReactNode;
}

/** The first tile in a location: a photo or a name adds an item, and a pasted list adds several. */
export function AddTile({ onAdd, onAddSeveral, onAddByPhoto, ...props }: AddTileProps) {
  const [lines, setLines] = useState<string>();
  const nameInput = useRef<HTMLInputElement>(null);

  function clearName() {
    if (nameInput.current) nameInput.current.value = "";
    nameInput.current?.focus();
    props.onNameChange("");
  }

  function addOne(event: KeyboardEvent<HTMLInputElement>) {
    const name = event.currentTarget.value.trim();
    if (event.nativeEvent.isComposing || event.key !== "Enter" || !name) return;
    onAdd(name);
    clearName();
  }

  function pasteLines(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text");
    if (namesIn(pasted).length < 2) return;
    event.preventDefault();
    setLines(pasted.trim());
  }

  const names = namesIn(lines ?? "");
  return (
    <li className={classes.tile}>
      <AddByPhotoButton tile onAddByPhoto={onAddByPhoto} />
      {lines === undefined ? (
        <TextInput
          ref={nameInput}
          aria-label="Add an item"
          placeholder="Add item"
          enterKeyHint="done"
          onChange={(event) => props.onNameChange(event.currentTarget.value.trim())}
          onKeyDown={addOne}
          onPaste={pasteLines}
        />
      ) : (
        <>
          <Textarea
            aria-label="Add several, one name per line"
            autosize
            autoFocus
            value={lines}
            onChange={(event) => setLines(event.currentTarget.value)}
          />
          <ButtonRow slim>
            <Button
              variant="strong"
              disabled={names.length === 0}
              onClick={() => {
                onAddSeveral(names);
                setLines(undefined);
              }}
            >
              Add {countWords(names.length, "item")}
            </Button>
            <Button variant="quiet" onClick={() => setLines(undefined)}>
              Cancel
            </Button>
          </ButtonRow>
        </>
      )}
      {lines === undefined && props.suggestion?.(clearName)}
    </li>
  );
}
