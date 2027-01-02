import { useState } from "react";
import { Fact } from "@/components/Fact";
import { Facts } from "@/components/Facts";
import { PrintedLabel } from "@/components/PrintedLabel";
import { SettingsFrame } from "@/components/SettingsFrame";
import { useLocationTree } from "@/features/locations";
import { labelImageAddress } from "@/lib/api/labelImageAddress";
import { ConnectedPrinterButtons } from "./ConnectedPrinterButtons";
import { LabelPrinterForm } from "./LabelPrinterForm";
import { SetUpPrinterButtons } from "./SetUpPrinterButtons";
import { useCheckPrinter, usePrintAddress } from "./useLabelPrinting";

/** A label from the home as it prints: a bin's, or any location's while there is no bin. */
function useSampleCode(): string | undefined {
  const locations = useLocationTree().data ?? [];
  return (locations.find((location) => location.type === "bin") ?? locations.at(0))?.id;
}

/** How the label printer is now; nothing until its address, null for none, is read. */
function usePrinterState(address: string | null | undefined): string | undefined {
  const check = useCheckPrinter(Boolean(address));
  if (address === undefined) return undefined;
  if (address === null) return "Not set up";
  if (check.isPending) return "Checking";
  return check.data?.connected ? "Connected" : "Can't reach labelqueue";
}

/** The label printer: whether it answers, a test label, and setting it up. */
export function LabelPrinterSettings() {
  const address = usePrintAddress().data?.print_address;
  const state = usePrinterState(address);
  const code = useSampleCode();
  const [changing, setChanging] = useState(false);
  const buttons = { changing, onChanging: () => setChanging(!changing) };
  return (
    <SettingsFrame
      setting="label-printer"
      state={state}
      actions={
        address ? (
          <ConnectedPrinterButtons {...buttons} address={address} sampleCode={code} />
        ) : (
          address === null && <SetUpPrinterButtons {...buttons} />
        )
      }
      lead={
        <>
          {changing && (
            <LabelPrinterForm
              label={address ? "Change" : "Set up"}
              saved={address ?? undefined}
              onClose={() => setChanging(false)}
            />
          )}
          {code && <PrintedLabel code={code} imageUrl={labelImageAddress(code)} sample />}
          {address && (
            <Facts>
              <Fact name="Address" wide>
                {address}
              </Fact>
            </Facts>
          )}
        </>
      }
    />
  );
}
