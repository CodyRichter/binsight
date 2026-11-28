import { Button, Switch } from "@mantine/core";
import { useState } from "react";
import { ChosenValue } from "@/components/ChosenValue";
import { EditableText } from "@/components/EditableText";
import { ListSection } from "@/components/ListSection";
import { QuantityStepper } from "@/components/QuantityStepper";
import { SettingRow } from "@/components/SettingRow";
import { SettingsGroup } from "@/components/SettingsGroup";
import { ValueRow } from "@/components/ValueRow";
import { Specimen } from "./Specimen";

export function ValuesSpecimen() {
  const [warranty, setWarranty] = useState("2027-03-01");
  const [serial, setSerial] = useState("");
  const [notes, setNotes] = useState("Bought with the dock.\nThe short one is in the car.");
  const [quantity, setQuantity] = useState(1);
  const [backups, setBackups] = useState(true);
  return (
    <Specimen title="Value rows" fullWidth gap={0}>
      <ListSection title="Details">
        <ValueRow beside name="Category">
          <ChosenValue
            value="Cables"
            label="Category"
            invitation="Add"
            onChoose={() => undefined}
          />
        </ValueRow>
        <ValueRow beside name="Serial number">
          <EditableText value={serial} label="Serial number" invitation="Add" onSave={setSerial} />
        </ValueRow>
        <ValueRow beside name="Warranty ends">
          <EditableText
            value={warranty}
            display={new Date(`${warranty}T00:00`).toLocaleDateString(undefined, {
              dateStyle: "medium",
            })}
            type="date"
            label="Warranty ends"
            invitation="Add"
            onSave={setWarranty}
          />
        </ValueRow>
        <ValueRow beside name="Quantity">
          <QuantityStepper value={quantity} onChange={setQuantity} />
        </ValueRow>
        <ValueRow beside name="Notes">
          <EditableText value={notes} label="Notes" invitation="Add" multiline onSave={setNotes} />
        </ValueRow>
      </ListSection>
      <ListSection title="Backups">
        <ValueRow name="Scheduled backups">
          <Switch
            aria-label="Scheduled backups"
            checked={backups}
            onChange={(event) => setBackups(event.currentTarget.checked)}
          />
        </ValueRow>
      </ListSection>
      <SettingsGroup label="Access">
        <ListSection title="Accounts" action={<Button variant="subtle">Add account</Button>}>
          <SettingRow name="sam" detail="You">
            <ChosenValue
              value="Admin"
              label="sam's role"
              invitation=""
              onChoose={() => undefined}
            />
          </SettingRow>
          <SettingRow name="dana">
            <ChosenValue
              value="View"
              label="dana's role"
              invitation=""
              onChoose={() => undefined}
            />
          </SettingRow>
        </ListSection>
        <ListSection title="MCP credentials">
          <SettingRow name="Claude Code">
            <Button>Revoke</Button>
          </SettingRow>
        </ListSection>
      </SettingsGroup>
      <SettingsGroup label="Data">
        <ListSection title="Backups kept">
          <SettingRow name="Nov 18, 2026, 3:00 AM">12.4 MB</SettingRow>
        </ListSection>
      </SettingsGroup>
    </Specimen>
  );
}
