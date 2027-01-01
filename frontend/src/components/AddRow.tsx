import { Button } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from "react";
import { AddByPhotoButton } from "./AddByPhotoButton";
import { AddSeveral } from "./AddSeveral";
import { ButtonRow } from "./ButtonRow";
import { namesIn } from "./namesIn";
import { TakenPhoto } from "./TakenPhoto";
import classes from "./AddRow.module.css";

interface AddRowProps {
  onAdd: (name: string) => void;
  onAddSeveral: (names: string[]) => void;
  /** The photo takes the name typed, or waits for one as `unnamed`. */
  onAddByPhoto: (photo: File, name: string | null) => void;
  onNameChange: (name: string) => void;
  /** The photo just added, while the field asks for its name. */
  unnamed?: { photo: File; onName: (name: string) => void; onSkip: () => void };
  /** Over what is below, such as an item already here with the name being typed. */
  suggestion?: (clearName: () => void) => ReactNode;
  /** Beside the field: the button that adds a location. */
  children?: ReactNode;
}

const asksForItem = { "aria-label": "Add an item", placeholder: "Add item" };
const asksForName = { "aria-label": "Name this item", placeholder: "Name this item" };

/** Everything that adds to a location: items by name, photo or pasted list, and locations. */
export function AddRow(props: AddRowProps) {
  const { onAdd, onAddSeveral, onAddByPhoto, onNameChange, unnamed, suggestion, children } = props;
  const [pasted, setPasted] = useState<string>();
  const nameInput = useRef<HTMLInputElement>(null);

  function clearName() {
    if (nameInput.current) nameInput.current.value = "";
    nameInput.current?.focus();
    onNameChange("");
  }

  function enterName(event: KeyboardEvent<HTMLInputElement>) {
    const name = event.currentTarget.value.trim();
    if (event.nativeEvent.isComposing || event.key !== "Enter" || !name) return;
    (unnamed?.onName ?? onAdd)(name);
    clearName();
  }

  function addPhoto(photo: File) {
    const name = nameInput.current?.value.trim() || null;
    // A name typed for the photo before this one is that one's.
    if (unnamed && name) unnamed.onName(name);
    onAddByPhoto(photo, unnamed ? null : name);
    clearName();
  }

  function pasteLines(event: ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text");
    if (unnamed || namesIn(text).length < 2) return;
    event.preventDefault();
    clearName();
    setPasted(text.trim());
  }

  function skip() {
    unnamed?.onSkip();
    clearName();
  }

  return (
    <div className={classes.row} data-naming={unnamed ? true : undefined}>
      <div className={classes.adder}>
        <div className={classes.field}>
          {unnamed ? <TakenPhoto photo={unnamed.photo} /> : <IconPlus aria-hidden />}
          <input
            ref={nameInput}
            className={classes.input}
            {...(unnamed ? asksForName : asksForItem)}
            enterKeyHint="done"
            onChange={(event) => onNameChange(event.currentTarget.value.trim())}
            onKeyDown={enterName}
            onPaste={pasteLines}
          />
          {unnamed && (
            <ButtonRow slim>
              <Button variant="quiet" onClick={skip}>
                Skip
              </Button>
            </ButtonRow>
          )}
          <AddByPhotoButton onAddByPhoto={addPhoto} />
        </div>
        <div className={classes.floating}>
          {pasted !== undefined && (
            <AddSeveral
              pasted={pasted}
              onAdd={(names) => {
                onAddSeveral(names);
                setPasted(undefined);
              }}
              onCancel={() => setPasted(undefined)}
            />
          )}
          {suggestion?.(clearName)}
        </div>
      </div>
      {children && <div className={classes.beside}>{children}</div>}
    </div>
  );
}
