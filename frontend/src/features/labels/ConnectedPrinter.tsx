import { Button, Stack } from "@mantine/core";
import { useState, type ReactNode } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { SettingState } from "@/components/SettingState";
import { LabelPrinterForm } from "./LabelPrinterForm";
import { PrinterButton } from "./PrinterButton";
import { useCheckPrinter, usePrintLabel, useRemovePrinter } from "./useLabelPrinting";

function TestLabelButton({ code }: { code: string }) {
  const { print, printing } = usePrintLabel(code);
  return (
    <PrinterButton print={print} printing={printing}>
      Print a test label
    </PrinterButton>
  );
}

interface ConnectedPrinterProps {
  address: string;
  /** Whose label the test prints; none while the home has no locations. */
  sampleCode?: string;
  picture: ReactNode;
}

function useStateWords(): string {
  const check = useCheckPrinter();
  if (check.isPending) return "Checking";
  return check.data?.connected ? "Connected" : "Can't reach labelqueue";
}

/** The label printer once set up: whether labelqueue answers now, and what can be done to it. */
export function ConnectedPrinter({ address, sampleCode, picture }: ConnectedPrinterProps) {
  const [changing, setChanging] = useState(false);
  const state = useStateWords();
  const remove = useRemovePrinter(address);
  return (
    <SettingState picture={picture} state={state} details={[address]}>
      <Stack gap="lg">
        <ButtonRow slim>
          {sampleCode && <TestLabelButton code={sampleCode} />}
          <Button aria-expanded={changing} onClick={() => setChanging(!changing)}>
            Change
          </Button>
          <Button variant="quiet" onClick={remove}>
            Remove
          </Button>
        </ButtonRow>
        {changing && (
          <LabelPrinterForm label="Change" saved={address} onClose={() => setChanging(false)} />
        )}
      </Stack>
    </SettingState>
  );
}
