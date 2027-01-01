import { Button, Textarea } from "@mantine/core";
import { useState } from "react";
import { ButtonRow } from "./ButtonRow";
import { countWords } from "./countWords";
import { namesIn } from "./namesIn";

interface AddSeveralProps {
  /** The list as it was pasted, one name to a line. */
  pasted: string;
  onAdd: (names: string[]) => void;
  onCancel: () => void;
}

/** A pasted list, to change before its names are added. */
export function AddSeveral({ pasted, onAdd, onCancel }: AddSeveralProps) {
  const [lines, setLines] = useState(pasted);
  const names = namesIn(lines);
  return (
    <>
      <Textarea
        label="One name per line"
        autosize
        maxRows={8}
        autoFocus
        value={lines}
        onChange={(event) => setLines(event.currentTarget.value)}
      />
      <ButtonRow slim>
        <Button variant="strong" disabled={names.length === 0} onClick={() => onAdd(names)}>
          Add {countWords(names.length, "item")}
        </Button>
        <Button variant="quiet" onClick={onCancel}>
          Cancel
        </Button>
      </ButtonRow>
    </>
  );
}
