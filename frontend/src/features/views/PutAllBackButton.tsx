import { Button } from "@mantine/core";
import { IconPackageImport } from "@tabler/icons-react";
import type { Item } from "@/features/items";
import { useAccess } from "@/lib/api/useAccess";
import { usePutAllBack } from "./usePutAllBack";

/** Puts back everything that is out, except what a person has; left out when they have it all. */
export function PutAllBackButton({ out }: { out: Item[] }) {
  const { canEdit } = useAccess();
  const putAllBack = usePutAllBack();
  if (!canEdit || out.every((item) => item.out_with)) return null;
  return (
    <Button leftSection={<IconPackageImport aria-hidden />} onClick={putAllBack}>
      Put all back
    </Button>
  );
}
