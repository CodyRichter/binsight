import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { showToast } from "@/lib/toast";
import type { components } from "@/types/api.generated";
import { shortDayText } from "./backupWords";

export type Backup = components["schemas"]["Backup"];
type BackupList = components["schemas"]["BackupList"];

const backupsKey = ["backups"] as const;

/** The backups kept on the home server, newest first. */
export function useBackups(fromFrame = false) {
  return useQuery({
    // A failure in the frame must not take the page beside it away.
    ...(fromFrame && { throwOnError: false }),
    queryKey: backupsKey,
    queryFn: ({ signal }) => api.get<BackupList>("/api/backups", signal),
  });
}

/** The day of the newest backup, in a word or a short date, for the Settings pane. */
export function useLastBackupDay(): string | undefined {
  const newest = useBackups(true).data?.backups.at(0);
  return newest && shortDayText(new Date(newest.taken_at), new Date());
}

/** Takes a backup now; the new row in the list is the confirmation. */
export function useBackUpNow(): () => void {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: () => api.post<Backup>("/api/backups"),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: backupsKey }),
    onError: (error) => showToast({ message: error.message, onRetry: () => mutate() }),
  });
  return () => mutate();
}
