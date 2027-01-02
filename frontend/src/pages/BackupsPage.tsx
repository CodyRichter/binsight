import { AdminPage } from "@/components/AdminPage";
import { BackupSettings } from "@/features/backups";

export function BackupsPage() {
  return (
    <AdminPage>
      <BackupSettings />
    </AdminPage>
  );
}
