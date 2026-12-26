import { AdminOnly } from "@/components/AdminOnly";
import { AppPage } from "@/components/AppPage";
import { PageHeader } from "@/components/PageHeader";
import { SettingsColumns } from "@/components/SettingsColumns";
import { ClaudeSection, PeopleSection, YouSection } from "@/features/auth";
import { BackupsSection } from "@/features/backups";
import { DataSection } from "@/features/import-export";
import { LabelPrinterSection } from "@/features/labels";

export function SettingsPage() {
  return (
    <AppPage current="settings" destination audience="signed in">
      <PageHeader title="Settings" />
      <SettingsColumns
        first={
          <>
            <YouSection />
            <AdminOnly>
              <PeopleSection />
              <ClaudeSection />
            </AdminOnly>
            <DataSection />
          </>
        }
        second={
          <AdminOnly>
            <BackupsSection />
            <LabelPrinterSection />
          </AdminOnly>
        }
      />
    </AppPage>
  );
}
