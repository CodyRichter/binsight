import { Button, Loader } from "@mantine/core";
import { IconDownload, IconPrinter, IconQrcode } from "@tabler/icons-react";
import { useState } from "react";
import { Link } from "react-router";
import { ActionPopover } from "@/components/ActionPopover";
import { ButtonRow } from "@/components/ButtonRow";
import { PrintedLabel } from "@/components/PrintedLabel";
import { ownLabelAddress, usePrintAddress, usePrintLabel } from "@/features/labels";
import { labelImageAddress } from "@/lib/api/labelImageAddress";
import { useAccess } from "@/lib/api/useAccess";
import { useLocationTree } from "./useLocations";

/** Direct Print: "Printing" with a spinner while the label is on its way. */
function DirectPrintButton({ print, printing }: { print: () => void; printing: boolean }) {
  return (
    <Button
      variant="strong"
      aria-busy={printing}
      onClick={print}
      leftSection={printing ? <Loader size={18} aria-hidden /> : <IconPrinter aria-hidden />}
    >
      {printing ? "Printing" : "Direct Print"}
    </Button>
  );
}

/** Print: the label on a sheet of paper, beside its neighbors' to fill it. */
function PaperPrintButton({ code }: { code: string }) {
  const locations = useLocationTree().data ?? [];
  return (
    <Button
      component={Link}
      to={ownLabelAddress(locations, code)}
      variant="strong"
      leftSection={<IconPrinter aria-hidden />}
    >
      Print
    </Button>
  );
}

/** Shows a location's label under its button, to print or download. */
export function LabelButton({ code }: { code: string }) {
  const [opened, setOpened] = useState(false);
  const address = labelImageAddress(code);
  const printAddress = usePrintAddress(opened);
  // Held here, not in the panel, so the toast's Print again still works once the panel closes.
  const { print, printing } = usePrintLabel(code, () => setOpened(false));
  const canPrint = useAccess().canEdit && Boolean(printAddress.data?.print_address);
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
        <ButtonRow slim>
          {canPrint && <DirectPrintButton print={print} printing={printing} />}
          {!canPrint && !printAddress.isPending && <PaperPrintButton code={code} />}
          <Button component="a" href={address} download leftSection={<IconDownload aria-hidden />}>
            Download
          </Button>
          <Button variant="quiet" onClick={() => setOpened(false)}>
            Cancel
          </Button>
        </ButtonRow>
      }
    >
      <PrintedLabel code={code} imageUrl={address} large />
    </ActionPopover>
  );
}
