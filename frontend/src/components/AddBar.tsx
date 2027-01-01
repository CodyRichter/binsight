import { Textarea } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from "react";
import { AddByPhotoButton } from "./AddByPhotoButton";
import { AddBarActions } from "./AddBarActions";
import { LocationCode } from "./LocationCode";
import { useWiderThan } from "./frameWidths";
import { namesIn } from "./namesIn";
import classes from "./AddBar.module.css";

interface AddBarProps {
  destinationCode?: string;
  destinationName?: string;
  onChangeDestination?: () => void;
  onAdd: (names: string[]) => void;
  onAddSeveral?: (names: string[]) => void;
  /** The photo takes the name typed, if there is one. */
  onAddByPhoto?: (photo: File, name: string | null) => void;
  onNameChange?: (name: string) => void;
  /** The name the field starts with, such as a search that found nothing. */
  defaultName?: string;
  suggestion?: (clearName: () => void) => ReactNode;
  autoFocus?: boolean;
  /** Drawn somewhere narrower than the page, such as a dialog, so its actions go on the line under it. */
  narrow?: boolean;
}

function destination(code?: string, name?: string) {
  if (code) return <LocationCode code={code} />;
  return name ?? "Inbox";
}

function destinationButton(props: AddBarProps): ReactNode {
  if (!props.onChangeDestination) return null;
  const where = props.destinationCode ?? props.destinationName ?? "Inbox";
  return (
    <button
      type="button"
      className={classes.destination}
      aria-label={`Add to ${where}, change destination`}
      onClick={props.onChangeDestination}
    >
      to {destination(props.destinationCode, props.destinationName)}
    </button>
  );
}

function useActionsInBar(narrow?: boolean) {
  const wide = useWiderThan("md");
  return wide && !narrow;
}

export function AddBar(props: AddBarProps) {
  const [several, setSeveral] = useState(false);
  const [switched, setSwitched] = useState(false);
  const [lines, setLines] = useState("");
  const nameInput = useRef<HTMLInputElement>(null);
  const inBar = useActionsInBar(props.narrow);

  function clearName() {
    if (nameInput.current) nameInput.current.value = "";
    nameInput.current?.focus();
    props.onNameChange?.("");
  }

  function switchField() {
    setSeveral(!several);
    setSwitched(true);
  }

  function submitOne() {
    const name = nameInput.current?.value.trim() ?? "";
    if (!name) return;
    props.onAdd([name]);
    clearName();
  }

  function addPhoto(photo: File) {
    const name = nameInput.current?.value.trim() || null;
    props.onAddByPhoto?.(photo, name);
    if (name) clearName();
  }

  function addOne(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.key !== "Enter") return;
    submitOne();
  }

  // Pasting several lines into the one-name field switches to adding several, lines kept.
  function pasteLines(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text");
    if (!props.onAddSeveral || namesIn(pasted).length < 2) return;
    event.preventDefault();
    setLines(pasted.trim());
    switchField();
  }

  function addSeveral() {
    const names = namesIn(lines);
    if (names.length === 0) return;
    props.onAddSeveral?.(names);
    setLines("");
  }

  const actions = (
    <AddBarActions
      several={several}
      onSwitch={props.onAddSeveral && switchField}
      onAdd={several ? addSeveral : submitOne}
    />
  );
  return (
    <div className={classes.addBar}>
      <div className={classes.bar}>
        <IconPlus aria-hidden className={classes.plus} />
        {several ? (
          <Textarea
            className={classes.several}
            aria-label="Add several, one name per line"
            placeholder="One name per line"
            autosize
            minRows={3}
            autoFocus
            value={lines}
            onChange={(event) => setLines(event.currentTarget.value)}
          />
        ) : (
          <input
            ref={nameInput}
            className={classes.input}
            aria-label="Add an item"
            placeholder="Add an item"
            defaultValue={props.defaultName}
            autoFocus={switched}
            data-autofocus={props.autoFocus || undefined}
            onChange={(event) => props.onNameChange?.(event.currentTarget.value.trim())}
            onKeyDown={addOne}
            onPaste={pasteLines}
          />
        )}
        {destinationButton(props)}
        {props.onAddByPhoto && <AddByPhotoButton onAddByPhoto={addPhoto} />}
        {inBar && actions}
      </div>
      {!several && props.suggestion?.(clearName)}
      {!inBar && <div className={classes.below}>{actions}</div>}
    </div>
  );
}
