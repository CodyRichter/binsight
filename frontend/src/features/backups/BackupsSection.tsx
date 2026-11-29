import { Button } from "@mantine/core";
import { IconDatabaseExport } from "@tabler/icons-react";
import { ListSection } from "@/components/ListSection";
import { PageState } from "@/components/PageState";
import { SettingRow } from "@/components/SettingRow";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { sizeText, takenText } from "./backupWords";
import { useBackUpNow, useBackups } from "./useBackups";

/** The Settings section listing the backups kept on the home server, with "Back up now". */
export function BackupsSection() {
  const backups = useBackups();
  const backUpNow = useBackUpNow();
  return (
    <PageState status={pageStatusOf(backups)} onRetry={() => void backups.refetch()}>
      <ListSection
        title="Backups"
        action={
          <Button
            variant="quiet"
            leftSection={<IconDatabaseExport aria-hidden size={20} />}
            onClick={backUpNow}
          >
            Back up now
          </Button>
        }
      >
        {backups.data?.backups.map((backup) => (
          <SettingRow key={backup.name} name={takenText(backup.taken_at)}>
            {sizeText(backup.size)}
          </SettingRow>
        ))}
      </ListSection>
    </PageState>
  );
}
