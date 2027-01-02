import { Button } from "@mantine/core";
import { PrinterButton } from "./PrinterButton";
import { usePrintLabel, useRemovePrinter } from "./useLabelPrinting";

function TestLabelButton({ code }: { code: string }) {
  const { print, printing } = usePrintLabel(code);
  return (
    <PrinterButton print={print} printing={printing}>
      Print a test label
    </PrinterButton>
  );
}

interface ConnectedPrinterButtonsProps {
  address: string;
  /** Whose label the test prints; none while the home has no locations. */
  sampleCode?: string;
  /** Whether the form that changes its address is open. */
  changing: boolean;
  onChanging: () => void;
}

/** What can be done to the label printer once it is set up. */
export function ConnectedPrinterButtons(props: ConnectedPrinterButtonsProps) {
  const { address, sampleCode, changing, onChanging } = props;
  const remove = useRemovePrinter(address);
  return (
    <>
      {sampleCode && <TestLabelButton code={sampleCode} />}
      <Button aria-expanded={changing} onClick={onChanging}>
        Change
      </Button>
      <Button variant="quiet" onClick={remove}>
        Remove
      </Button>
    </>
  );
}
