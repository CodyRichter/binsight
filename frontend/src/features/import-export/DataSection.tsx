import { Button } from "@mantine/core";
import { useRef, useState, type ChangeEvent } from "react";
import { Link } from "react-router";
import { AdminOnly } from "@/components/AdminOnly";
import { ListSection } from "@/components/ListSection";
import { SettingRow } from "@/components/SettingRow";
import { exportAddress } from "@/lib/api/exportAddress";
import type { ImportProblem } from "./importProblems";
import { ImportProblemsSheet } from "./ImportProblemsSheet";
import { useImport } from "./useImport";

/** The Settings section for the insurance list, and for an admin downloading everything and importing a CSV file. */
export function DataSection() {
  const [problems, setProblems] = useState<ImportProblem[]>([]);
  const importFile = useImport(setProblems);
  const input = useRef<HTMLInputElement>(null);
  const picked = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (chosen) importFile(chosen);
  };
  return (
    <>
      <ListSection title="Data">
        <SettingRow name="Insurance list">
          <Button component={Link} to="/insurance">
            Open
          </Button>
        </SettingRow>
        <AdminOnly>
          <SettingRow name="Export everything">
            <Button component="a" href={exportAddress()} download>
              Download
            </Button>
          </SettingRow>
          <SettingRow name="Import from CSV">
            <Button onClick={() => input.current?.click()}>Choose file</Button>
            <input
              ref={input}
              hidden
              type="file"
              accept=".csv,text/csv"
              aria-label="CSV file"
              onChange={picked}
            />
          </SettingRow>
        </AdminOnly>
      </ListSection>
      <ImportProblemsSheet problems={problems} onClose={() => setProblems([])} />
    </>
  );
}
