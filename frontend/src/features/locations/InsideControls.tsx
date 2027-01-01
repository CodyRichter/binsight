import { Button } from "@mantine/core";
import { ButtonRow } from "@/components/ButtonRow";
import { useTouch } from "@/components/useTouch";
import type { ItemSelection } from "@/features/items";

interface InsideControlsProps {
  /** Whether any items show, so there is something to select. */
  hasItems: boolean;
  selection: ItemSelection;
}

/** What is done to the items inside a location: picking some, where no box shows to pick by. */
export function InsideControls({ hasItems, selection }: InsideControlsProps) {
  const touch = useTouch();
  if (!touch || !selection.select || !hasItems) return null;
  return (
    <ButtonRow quiet>
      <Button variant="quiet" onClick={selection.start}>
        Select
      </Button>
    </ButtonRow>
  );
}
