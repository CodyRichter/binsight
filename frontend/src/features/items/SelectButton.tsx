import { Button } from "@mantine/core";
import { ButtonRow } from "@/components/ButtonRow";
import { useTouch } from "@/components/useTouch";
import type { ItemSelection } from "./useItemSelection";

interface SelectButtonProps {
  /** Whether any items show, so there is something to select. */
  hasItems: boolean;
  selection: ItemSelection;
}

/** Starts picking some of the items shown as tiles, where no box shows to pick by. */
export function SelectButton({ hasItems, selection }: SelectButtonProps) {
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
