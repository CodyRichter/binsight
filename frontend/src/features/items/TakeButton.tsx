import { Button } from "@mantine/core";
import { IconPackageExport, IconPackageImport } from "@tabler/icons-react";

interface TakeButtonProps {
  /** On a page, where putting its subject back is the next step; taking it never is. */
  strongPutBack?: boolean;
  onTake?: () => void;
  /** Offered when there is nothing to take. */
  onPutBack?: () => void;
}

/** The button for taking a thing out, or putting it back once it is away. */
export function TakeButton({ strongPutBack, onTake, onPutBack }: TakeButtonProps) {
  if (onTake) {
    return (
      <Button leftSection={<IconPackageExport aria-hidden />} onClick={onTake}>
        Take out
      </Button>
    );
  }
  if (!onPutBack) return null;
  return (
    <Button
      variant={strongPutBack ? "strong" : "default"}
      leftSection={<IconPackageImport aria-hidden />}
      onClick={onPutBack}
    >
      Put back
    </Button>
  );
}
