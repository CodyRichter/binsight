import { Button } from "@mantine/core";
import { IconArrowsMove } from "@tabler/icons-react";
import { useContext, useState } from "react";
import { FrameAdditionsContext } from "@/components/frameAdditions";
import type { Destination, Item } from "./useItems";

interface ItemMoveButtonProps {
  item: Item;
  /** For an item with no home, which a location is the first thing to give. */
  strong?: boolean;
  /** The word alone, as on a list's rows. */
  noIcon?: boolean;
  onMove: (place: Destination) => void;
}

/** Move, asking where to under the button. */
export function ItemMoveButton({ item, strong, noIcon, onMove }: ItemMoveButtonProps) {
  const { MoveQuestion } = useContext(FrameAdditionsContext);
  const [asking, setAsking] = useState(false);
  if (!MoveQuestion) return null;
  return (
    <MoveQuestion
      target={
        <Button
          variant={strong ? "strong" : "default"}
          leftSection={!noIcon && <IconArrowsMove aria-hidden />}
          onClick={() => setAsking(true)}
        >
          Move
        </Button>
      }
      opened={asking}
      onClose={() => setAsking(false)}
      currentId={item.home_location_id}
      onPick={onMove}
    />
  );
}
