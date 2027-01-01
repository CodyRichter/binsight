import { Button, Group } from "@mantine/core";
import type { FormEvent, ReactElement, ReactNode } from "react";
import { ActionPopover } from "./ActionPopover";
import { ButtonRow } from "./ButtonRow";
import { Sheet } from "./Sheet";

export interface QuestionProps {
  title: string;
  /** Shows the title under a button too, where the word that asked is not in sight. */
  titled?: boolean;
  /** The button that asks, which it opens under; without one it opens in a sheet. */
  target?: ReactElement;
  /** The target holds a menu, and one of its rows asks this. */
  fromMenu?: boolean;
  opened: boolean;
  onClose: () => void;
  /** The answers to pick from by tapping. */
  rows?: ReactNode;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  /** The word on the button that sends what is typed; left out when a row is the answer. */
  submit?: string;
  /** One more answer, as a quiet button: "No category". */
  other?: { word: string; onPick: () => void };
  /** The fields; left out when the rows are all the answers there are. */
  children?: ReactNode;
}

/** One short question before a change: under the button that asks it, or in a sheet. */
export function Question(props: QuestionProps) {
  const { title, target, fromMenu, submit, other, children, ...panel } = props;
  const buttons = (
    <>
      {submit && (
        <Button type="submit" variant="strong">
          {submit}
        </Button>
      )}
      {other && (
        <Button variant={target ? "default" : "quiet"} onClick={other.onPick}>
          {other.word}
        </Button>
      )}
    </>
  );
  if (!target) {
    return (
      <Sheet title={title} {...panel}>
        {children}
        {(submit || other) && <Group grow={Boolean(submit)}>{buttons}</Group>}
      </Sheet>
    );
  }
  return (
    <ActionPopover
      label={title}
      target={target}
      fromMenu={fromMenu}
      {...panel}
      buttons={
        <ButtonRow slim>
          {buttons}
          <Button variant="quiet" onClick={panel.onClose}>
            Cancel
          </Button>
        </ButtonRow>
      }
    >
      {children}
    </ActionPopover>
  );
}
