import { Button } from "@mantine/core";
import { IconDownload, IconTableImport } from "@tabler/icons-react";
import { useState } from "react";
import { FilePicker } from "@/components/FilePicker";
import { ListSection } from "@/components/ListSection";
import { Mark } from "@/components/Mark";
import { MarkRow } from "@/components/MarkRow";
import { SettingsFrame } from "@/components/SettingsFrame";
import { exportAddress } from "@/lib/api/exportAddress";
import type { ImportProblem } from "./importProblems";
import { ImportProblemsSheet } from "./ImportProblemsSheet";
import { InsuranceRow } from "./InsuranceRow";
import { useImport } from "./useImport";

/** What goes out of Binsight and comes into it: the insurance list, the export and an import. */
export function DataSettings() {
  const [problems, setProblems] = useState<ImportProblem[]>([]);
  const importFile = useImport(setProblems);
  return (
    <SettingsFrame setting="data">
      <ListSection>
        <InsuranceRow />
        <MarkRow
          mark={
            <Mark>
              <IconDownload size={20} />
            </Mark>
          }
          name="Everything in Binsight"
          detail="Zip"
        >
          <Button
            component="a"
            href={exportAddress()}
            download
            aria-label="Export everything in Binsight"
          >
            Export
          </Button>
        </MarkRow>
        <MarkRow
          mark={
            <Mark>
              <IconTableImport size={20} />
            </Mark>
          }
          name="Items from a file"
          detail="CSV or zip"
        >
          <FilePicker
            label="CSV file or zip"
            accept=".csv,text/csv,.zip,application/zip"
            onPick={importFile}
          >
            {(choose) => (
              <Button aria-label="Import items from a file" onClick={choose}>
                Import
              </Button>
            )}
          </FilePicker>
        </MarkRow>
      </ListSection>
      <ImportProblemsSheet problems={problems} onClose={() => setProblems([])} />
    </SettingsFrame>
  );
}
