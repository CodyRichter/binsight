import { Button } from "@mantine/core";
import { IconPackageExport, IconPackageImport } from "@tabler/icons-react";

interface TakeButtonProps {
  /** On a page, where taking its subject is the main thing to do. */
  strong?: boolean;
  onTake?: () => void;
  /** Offered when there is nothing to take. */
  onPutBack?: () => void;
}

/** A page header's button for taking its thing, or putting it back once it is away. */
export function TakeButton({ strong, onTake, onPutBack }: TakeButtonProps) {
  const variant = strong ? "strong" : "default";
  if (onTake) {
    return (
      <Button variant={variant} leftSection={<IconPackageExport aria-hidden />} onClick={onTake}>
        Take
      </Button>
    );
  }
  if (!onPutBack) return null;
  return (
    <Button variant={variant} leftSection={<IconPackageImport aria-hidden />} onClick={onPutBack}>
      Put back
    </Button>
  );
}
