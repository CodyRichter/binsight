import { IconCash, IconGift, IconTrashX } from "@tabler/icons-react";
import type { ReactElement } from "react";
import { NameRow } from "@/components/NameRow";
import { Question } from "@/components/Question";
import type { NewStatus } from "./newStatus";

interface RetireQuestionProps {
  /** The menu that asks; without one it opens in a sheet. */
  target?: ReactElement;
  opened: boolean;
  /** Asked of more than one item. */
  several?: boolean;
  onPick: (change: NewStatus) => void;
  onClose: () => void;
}

const answers = [
  { status: "sold", words: "Sold", Icon: IconCash },
  { status: "given_away", words: "Given away", Icon: IconGift },
  { status: "thrown_away", words: "Thrown away", Icon: IconTrashX },
] as const;

/** Saying what became of an item no longer owned, which archives it. */
export function RetireQuestion(props: RetireQuestionProps) {
  const { target, opened, several, onPick, onClose } = props;
  return (
    <Question
      target={target}
      fromMenu
      opened={opened}
      title={several ? "What happened to them?" : "What happened to it?"}
      titled
      onClose={onClose}
      rows={answers.map(({ status, words, Icon }) => (
        <NameRow
          key={status}
          name={words}
          icon={<Icon aria-hidden size={20} />}
          onPick={() => {
            onClose();
            onPick({ status });
          }}
        />
      ))}
    />
  );
}
