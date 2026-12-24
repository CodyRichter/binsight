import { PrintedLabel } from "@/components/PrintedLabel";
import { Section } from "@/components/Section";
import { useLocationTree } from "@/features/locations";
import { labelImageAddress } from "@/lib/api/labelImageAddress";
import { ConnectedPrinter } from "./ConnectedPrinter";
import { NoLabelPrinter } from "./NoLabelPrinter";
import { usePrintAddress } from "./useLabelPrinting";

/** A label from the home as it prints: a bin's, or any location's while there is no bin. */
function useSampleCode(): string | undefined {
  const locations = useLocationTree().data ?? [];
  return (locations.find((location) => location.type === "bin") ?? locations.at(0))?.id;
}

/** The Settings section for the label printer: whether it answers, a test label, and setting it up. */
export function LabelPrinterSection() {
  const printAddress = usePrintAddress();
  const code = useSampleCode();
  if (!printAddress.isSuccess) return null;
  const address = printAddress.data.print_address;
  const picture = code && <PrintedLabel code={code} imageUrl={labelImageAddress(code)} sample />;
  return (
    <Section title="Label printer">
      {address ? (
        <ConnectedPrinter key={address} address={address} sampleCode={code} picture={picture} />
      ) : (
        <NoLabelPrinter picture={picture} />
      )}
    </Section>
  );
}
