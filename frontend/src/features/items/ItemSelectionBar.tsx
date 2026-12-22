import { Button } from "@mantine/core";
import { IconArrowsMove } from "@tabler/icons-react";
import { useContext, useState } from "react";
import { FrameAdditionsContext } from "@/components/frameAdditions";
import { SelectionBar } from "@/components/SelectionBar";
import { CategoryQuestion } from "./CategoryQuestion";
import { putBack, taken } from "./newStatus";
import { OutWithQuestion } from "./OutWithQuestion";
import { itemCount } from "./placeName";
import { selectionMenu } from "./selectionMenu";
import { TagQuestion } from "./TagQuestion";
import { TakeButton } from "./TakeButton";
import { useBulkEdits } from "./useBulkEdit";
import type { Item } from "./useItems";

interface ItemSelectionBarProps {
  selected: Pick<Item, "id" | "status">[];
  /** The location whose page holds the list, left out of where to move to. */
  here: string | null;
  /** Ends the selection: on Close, and once an edit is stored. */
  onEnd: () => void;
}

/** The bar shown while items are selected: Take or Put back, Move, and More for the rest. */
export function ItemSelectionBar({ selected, here, onEnd }: ItemSelectionBarProps) {
  const { MoveQuestion } = useContext(FrameAdditionsContext);
  const [sheet, setSheet] = useState<"move" | "tag" | "category" | "outWith">();
  const edits = useBulkEdits(onEnd);
  const close = () => setSheet(undefined);
  const ids = selected.map((item) => item.id);
  const inPlace = selected.some((item) => item.status === "in_place");
  const away = selected.some((item) => item.status !== "in_place");
  const onPutBack = away ? () => edits.status(ids, putBack) : undefined;
  const actions = (
    <>
      <TakeButton
        onTake={inPlace ? () => edits.status(ids, taken) : undefined}
        onPutBack={onPutBack}
      />
      {MoveQuestion && (
        <Button leftSection={<IconArrowsMove aria-hidden />} onClick={() => setSheet("move")}>
          Move
        </Button>
      )}
      {selectionMenu({
        onPutBack: inPlace ? onPutBack : undefined,
        onOutWith: () => setSheet("outWith"),
        onStatus: (change) => edits.status(ids, change),
        onTag: () => setSheet("tag"),
        onCategory: () => setSheet("category"),
        onDelete: () => edits.remove(ids, null),
      })}
    </>
  );
  return (
    <>
      <SelectionBar count={ids.length} actions={ids.length > 0 && actions} onClose={onEnd} />
      {MoveQuestion && (
        <MoveQuestion
          opened={sheet === "move"}
          onClose={close}
          currentId={here}
          title={`Move ${itemCount(ids.length)} to`}
          onPick={(place) => edits.move(ids, place)}
        />
      )}
      <TagQuestion
        opened={sheet === "tag"}
        current={[]}
        onAdd={(tag) => edits.tag(ids, tag)}
        onClose={close}
      />
      <CategoryQuestion
        opened={sheet === "category"}
        current={undefined}
        onPick={(category) => edits.category(ids, category)}
        onClose={close}
      />
      <OutWithQuestion
        opened={sheet === "outWith"}
        onTake={(outWith) => edits.status(ids, { ...taken, out_with: outWith })}
        onClose={close}
      />
    </>
  );
}
