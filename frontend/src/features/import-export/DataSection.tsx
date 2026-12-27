import { Button } from "@mantine/core";
import { IconDownload, IconFileText, IconTableImport } from "@tabler/icons-react";
import { useRef, useState, type ChangeEvent } from "react";
import { Link } from "react-router";
import { AdminOnly } from "@/components/AdminOnly";
import { ButtonRow } from "@/components/ButtonRow";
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
  const input = useRef<HTMLInputElement>(null);
  const { canEdit } = useAccess();
  const picked = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (chosen) importFile(chosen);
  };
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
          <Button
            leftSection={<IconTableImport aria-hidden />}
            onClick={() => input.current?.click()}
          >
            Import items
          </Button>
          <input
            ref={input}
            hidden
            type="file"
            accept=".csv,text/csv,.zip,application/zip"
            aria-label="CSV file or zip"
            onChange={picked}
          />
        </AdminOnly>
      </ButtonRow>
      <ImportProblemsSheet problems={problems} onClose={() => setProblems([])} />
    </Section>
  );
}
