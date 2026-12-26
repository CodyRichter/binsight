import { Button } from "@mantine/core";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { DayGrid } from "@/components/DayGrid";
import { PageState } from "@/components/PageState";
import { Section } from "@/components/Section";
import { SettingState } from "@/components/SettingState";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { backupsOn, lastDays, sizeText, takenText, timeText } from "./backupWords";
import { useBackUpNow, useBackups, type Backup } from "./useBackups";

function KeptBackups({ backups }: { backups: Backup[] }) {
  // The day tapped, until another backup is taken, which shows itself.
  const [picked, setPicked] = useState<{ day: Date; newest?: string }>();
  const backUpNow = useBackUpNow();
  const today = new Date();
  const newest = backups.at(0);
  const latest = newest && new Date(newest.taken_at);
  const chosen = picked?.newest === newest?.name ? (picked?.day ?? latest) : latest;
  const [shown, ...earlier] = chosen ? backupsOn(backups, chosen) : [];
  return (
    <SettingState
      picture={
        <DayGrid
          label="Backups kept"
          days={lastDays(today)}
          kept={(day) => backupsOn(backups, day).length > 0}
          chosen={chosen}
          onChoose={(day) => setPicked({ day, newest: newest?.name })}
        />
      }
      state={shown ? takenText(shown.taken_at, today) : "No backups yet"}
      details={
        shown && [
          sizeText(shown.size),
          ...earlier.map((each) => `Also ${timeText(each.taken_at)}, ${sizeText(each.size)}`),
        ]
      }
    >
      <ButtonRow slim>
        <Button onClick={backUpNow}>Back up now</Button>
      </ButtonRow>
    </SettingState>
  );
}

/** The Settings section for the backups kept on the home server, by day, with "Back up now". */
export function BackupsSection() {
  const backups = useBackups();
  return (
    <Section title="Backups">
      <PageState part status={pageStatusOf(backups)} onRetry={() => void backups.refetch()}>
        {backups.data && <KeptBackups backups={backups.data.backups} />}
      </PageState>
    </Section>
  );
}
