import { AdminOnly } from "@/components/AdminOnly";
import { AppFrame } from "@/components/AppFrame";
import { PageHeader } from "@/components/PageHeader";
import { SettingsColumns } from "@/components/SettingsColumns";
import { AccessSection } from "@/features/auth";
import { BackupsSection } from "@/features/backups";
import { DataSection } from "@/features/import-export";
import { LabelPrintingSection } from "@/features/labels";

export function SettingsPage() {
  return (
    <AppFrame current="settings" destination audience="signed in">
      <PageHeader title="Settings" />
      <SettingsColumns
        first={
          <>
            <AccessSection />
            <DataSection />
          </>
        }
        second={
          <AdminOnly>
            <BackupsSection />
            <LabelPrintingSection />
          </AdminOnly>
        }
      />
    </AppFrame>
  );
}
