import { Button } from "@mantine/core";
import { IconPackageExport, IconPackageImport } from "@tabler/icons-react";

interface TakeButtonProps {
  onTake?: () => void;
  /** Offered when there is nothing to take. */
  onPutBack?: () => void;
}

/** A page header's button for taking its thing, or putting it back once it is away. */
export function TakeButton({ onTake, onPutBack }: TakeButtonProps) {
  if (onTake) {
    return (
      <Button leftSection={<IconPackageExport aria-hidden />} onClick={onTake}>
        Take
      </Button>
    );
  }
  if (!onPutBack) return null;
  return (
    <Button leftSection={<IconPackageImport aria-hidden />} onClick={onPutBack}>
      Put back
    </Button>
  );
}
