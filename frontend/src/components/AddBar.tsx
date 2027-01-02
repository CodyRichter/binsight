import { Textarea, UnstyledButton } from "@mantine/core";
import { useState, type ReactNode } from "react";
import { AddBarActions } from "./AddBarActions";
import { AddByPhotoButton } from "./AddByPhotoButton";
import { AddField } from "./AddField";
import { LocationCode } from "./LocationCode";
import { useWiderThan } from "./frameWidths";
import { namesIn } from "./namesIn";
import { useNameField } from "./useNameField";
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

function destination(code?: string, name?: string): ReactNode {
  if (!code) return name ? `to ${name}` : "No location";
  return (
    <>
      to <LocationCode code={code} />
    </>
  );
}

function destinationButton(props: AddBarProps): ReactNode {
  if (!props.onChangeDestination) return null;
  const where = props.destinationCode ?? props.destinationName;
  return (
    <UnstyledButton
      className={classes.destination}
      aria-label={`Add ${where ? `to ${where}` : "with no location"}, change destination`}
      onClick={props.onChangeDestination}
    >
      {destination(props.destinationCode, props.destinationName)}
    </UnstyledButton>
  );
}

function severalField(shown: boolean, lines: string, onChange: (lines: string) => void) {
  if (!shown) return undefined;
  return (
    <Textarea
      className={classes.several}
      classNames={{ input: classes.lines }}
      aria-label="Add several, one name per line"
      placeholder="One name per line"
      autosize
      minRows={3}
      autoFocus
      value={lines}
      onChange={(event) => onChange(event.currentTarget.value)}
    />
  );
}

function useActionsInBar(narrow?: boolean) {
  const wide = useWiderThan("md");
  return wide && !narrow;
}

export function AddBar(props: AddBarProps) {
  const { onAdd, onAddSeveral, onAddByPhoto, onNameChange } = props;
  const [several, setSeveral] = useState(false);
  const [switched, setSwitched] = useState(false);
  const [lines, setLines] = useState("");
  const inBar = useActionsInBar(props.narrow);

  function switchField() {
    setSeveral(!several);
    setSwitched(true);
  }

  const name = useNameField({
    onEnter: (typed) => onAdd([typed]),
    onNameChange,
    onPasteSeveral:
      onAddSeveral &&
      ((pasted) => {
        setLines(pasted);
        switchField();
      }),
  });

  function addPhoto(photo: File) {
    const typed = name.typed() || null;
    onAddByPhoto?.(photo, typed);
    if (typed) name.clear();
  }

  function addSeveral() {
    const names = namesIn(lines);
    if (names.length === 0) return;
    onAddSeveral?.(names);
    setLines("");
  }

  const actions = (
    <AddBarActions
      several={several}
      onSwitch={onAddSeveral && switchField}
      onAdd={several ? addSeveral : name.enter}
    />
  );
  return (
    <div className={classes.addBar}>
      <AddField
        {...name.field}
        aria-label="Add an item"
        placeholder="Add an item"
        defaultValue={props.defaultName}
        autoFocus={switched}
        data-autofocus={props.autoFocus || undefined}
        several={severalField(several, lines, setLines)}
      >
        {destinationButton(props)}
        {onAddByPhoto && <AddByPhotoButton onAddByPhoto={addPhoto} />}
        {inBar && actions}
      </AddField>
      {!several && props.suggestion?.(name.clear)}
      {!inBar && <div className={classes.below}>{actions}</div>}
    </div>
  );
}
