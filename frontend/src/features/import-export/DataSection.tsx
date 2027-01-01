import { Button } from "@mantine/core";
import { IconDownload, IconFileText, IconTableImport } from "@tabler/icons-react";
import { useState } from "react";
import { Link } from "react-router";
import { AdminOnly } from "@/components/AdminOnly";
import { ButtonRow } from "@/components/ButtonRow";
import { FilePicker } from "@/components/FilePicker";
import { Section } from "@/components/Section";
import { exportAddress } from "@/lib/api/exportAddress";
import { useAccess } from "@/lib/api/useAccess";
import type { ImportProblem } from "./importProblems";
import { ImportProblemsSheet } from "./ImportProblemsSheet";
import { useImport } from "./useImport";

/** The Settings section for the insurance list, and for an admin's export and import; none of it is for a View account. */
export function DataSection() {
  const [problems, setProblems] = useState<ImportProblem[]>([]);
  const importFile = useImport(setProblems);
  const { canEdit } = useAccess();
  if (!canEdit) return null;
  return (
    <Section title="Data">
      <ButtonRow>
        <Button component={Link} to="/insurance" leftSection={<IconFileText aria-hidden />}>
          Insurance list
        </Button>
        <AdminOnly>
          <Button
            component="a"
            href={exportAddress()}
            download
            leftSection={<IconDownload aria-hidden />}
          >
            Export everything
          </Button>
          <FilePicker
            label="CSV file or zip"
            accept=".csv,text/csv,.zip,application/zip"
            onPick={importFile}
          >
            {(choose) => (
              <Button leftSection={<IconTableImport aria-hidden />} onClick={choose}>
                Import items
              </Button>
            )}
          </FilePicker>
        </AdminOnly>
      </ButtonRow>
      <ImportProblemsSheet problems={problems} onClose={() => setProblems([])} />
    </Section>
  );
}
