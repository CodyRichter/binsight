import { Button, Stack } from "@mantine/core";
import { IconDownload, IconFileText, IconQrcode } from "@tabler/icons-react";
import { useState } from "react";
import { Link } from "react-router";
import { ActionPopover } from "@/components/ActionPopover";
import { PrintedLabel } from "@/components/PrintedLabel";
import { ownLabelAddress, PrinterButton, usePrintAddress, usePrintLabel } from "@/features/labels";
import { labelImageAddress } from "@/lib/api/labelImageAddress";
import { useAccess } from "@/lib/api/useAccess";
import { useLocationTree } from "./useLocations";

const wide = { fullWidth: true, justify: "flex-start" } as const;

/** Print on paper: the label on a sheet, beside its neighbors' to fill it. */
function PaperButton({ code, strong }: { code: string; strong: boolean }) {
  const locations = useLocationTree().data ?? [];
  return (
    <Button
      {...wide}
      component={Link}
      to={ownLabelAddress(locations, code)}
      variant={strong ? "strong" : "default"}
      leftSection={<IconFileText aria-hidden />}
    >
      Print on paper
    </Button>
  );
}

/** Shows a location's label under its button, to print or download. */
export function LabelButton({ code }: { code: string }) {
  const [opened, setOpened] = useState(false);
  const address = labelImageAddress(code);
  const { canEdit } = useAccess();
  // Asked before the panel opens, so its buttons do not move once it has.
  const hasPrinter = Boolean(usePrintAddress(canEdit).data?.print_address) && canEdit;
  // Held here, not in the panel, so the toast's Print again still works once the panel closes.
  const { print, printing } = usePrintLabel(code, () => setOpened(false));
  return (
    <ActionPopover
      label="Label"
      target={
        <Button leftSection={<IconQrcode aria-hidden />} onClick={() => setOpened(true)}>
          Label
        </Button>
      }
      opened={opened}
      onClose={() => setOpened(false)}
      buttons={
        <Stack gap="sm">
          {hasPrinter && (
            <PrinterButton {...wide} variant="strong" print={print} printing={printing}>
              Print to label printer
            </PrinterButton>
          )}
          <PaperButton code={code} strong={!hasPrinter} />
          <Button
            {...wide}
            component="a"
            href={address}
            download
            leftSection={<IconDownload aria-hidden />}
          >
            Download image
          </Button>
        </Stack>
      }
    >
      <PrintedLabel code={code} imageUrl={address} large />
    </ActionPopover>
  );
}
