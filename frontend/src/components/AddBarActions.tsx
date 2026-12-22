import { Button } from "@mantine/core";

interface AddBarActionsProps {
  several: boolean;
  onSwitch?: () => void;
  onAdd: () => void;
}

/** The add bar's Add several (or Add one) and Add buttons. */
export function AddBarActions({ several, onSwitch, onAdd }: AddBarActionsProps) {
  return (
    <>
      {onSwitch && (
        <Button variant="quiet" onClick={onSwitch}>
          {several ? "Add one" : "Add several"}
        </Button>
      )}
      <Button onClick={onAdd}>Add</Button>
    </>
  );
}
