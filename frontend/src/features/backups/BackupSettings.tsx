import { Button } from "@mantine/core";
import { IconArchive } from "@tabler/icons-react";
import { useState } from "react";
import { DayGrid } from "@/components/DayGrid";
import { ListSection } from "@/components/ListSection";
import { Mark } from "@/components/Mark";
import { MarkRow } from "@/components/MarkRow";
import { PageState } from "@/components/PageState";
import { SettingsFrame } from "@/components/SettingsFrame";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { backupsOn, dayText, lastDays, sizeText, takenText, timeText } from "./backupWords";
import { useBackUpNow, useBackups, type Backup } from "./useBackups";

/** The day whose backups are listed: the one tapped, until another backup is taken. */
function useChosenDay(newest: Backup | undefined) {
  const [picked, setPicked] = useState<{ day: Date; newest?: string }>();
  const latest = newest && new Date(newest.taken_at);
  const chosen = picked?.newest === newest?.name ? (picked?.day ?? latest) : latest;
  return [chosen, (day: Date) => setPicked({ day, newest: newest?.name })] as const;
}

function lastBackedUp(kept: Backup[] | undefined, today: Date): string | undefined {
  if (!kept) return undefined;
  return kept.length > 0 ? takenText(kept[0].taken_at, today) : "No backups yet";
}

/** The backups kept on the home server, by day, with "Back up now". */
export function BackupSettings() {
  const backups = useBackups();
  const backUpNow = useBackUpNow();
  const kept = backups.data?.backups;
  const [chosen, choose] = useChosenDay(kept?.at(0));
  const today = new Date();
  const taken = kept && chosen ? backupsOn(kept, chosen) : [];
  return (
    <SettingsFrame
      setting="backups"
      state={lastBackedUp(kept, today)}
      actions={
        <Button variant="strong" onClick={backUpNow}>
          Back up now
        </Button>
      }
      lead={
        kept && (
          <DayGrid
            label="Backups kept"
            days={lastDays(today)}
            kept={(day) => backupsOn(kept, day).length > 0}
            chosen={chosen}
            onChoose={choose}
          />
        )
      }
    >
      <PageState status={pageStatusOf(backups)} onRetry={() => void backups.refetch()}>
        {chosen && (
          <ListSection title={dayText(chosen, today)} count={taken.length}>
            {taken.map(({ name, taken_at, size }) => (
              <MarkRow
                key={name}
                mark={
                  <Mark>
                    <IconArchive size={20} />
                  </Mark>
                }
                name={timeText(taken_at)}
                detail={sizeText(size)}
              />
            ))}
          </ListSection>
        )}
      </PageState>
    </SettingsFrame>
  );
}
