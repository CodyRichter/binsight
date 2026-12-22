import { Button, Stack, TextInput } from "@mantine/core";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { PrintedLabel } from "@/components/PrintedLabel";
import { Section } from "@/components/Section";
import { SettingState } from "@/components/SettingState";
import { useLocationTree } from "@/features/locations";
import { labelImageAddress } from "@/lib/api/labelImageAddress";
import { usePrintAddress, useSetPrintAddress } from "./useLabelPrinting";

/** A label from the home as it prints: a bin's, or any location's while there is no bin. */
function useSampleCode(): string | undefined {
  const locations = useLocationTree().data ?? [];
  return (locations.find((location) => location.type === "bin") ?? locations.at(0))?.id;
}

function AddressForm({ saved }: { saved: string }) {
  const [typed, setTyped] = useState(saved);
  const save = useSetPrintAddress();
  const changed = typed.trim() !== saved;
  return (
    <form
      aria-label="Print address"
      onSubmit={(event) => {
        event.preventDefault();
        if (changed) save(typed.trim());
      }}
    >
      <Stack gap="md">
        <TextInput
          label="Print address"
          type="url"
          placeholder="http://printer.local/print"
          value={typed}
          onChange={(event) => setTyped(event.currentTarget.value)}
        />
        {changed && (
          <ButtonRow slim>
            <Button type="submit" variant="strong">
              Save
            </Button>
            <Button variant="quiet" onClick={() => setTyped(saved)}>
              Cancel
            </Button>
          </ButtonRow>
        )}
      </Stack>
    </form>
  );
}

/** The Settings section naming the label printer Direct Print sends each label's PNG to. */
export function LabelPrintingSection() {
  const printAddress = usePrintAddress();
  const code = useSampleCode();
  if (!printAddress.isSuccess) return null;
  const saved = printAddress.data.print_address ?? "";
  return (
    <Section title="Labels">
      <SettingState
        picture={code && <PrintedLabel code={code} imageUrl={labelImageAddress(code)} sample />}
      >
        <AddressForm key={saved} saved={saved} />
      </SettingState>
    </Section>
  );
}
