import { AdminOnly } from "@/components/AdminOnly";
import { AppFrame } from "@/components/AppFrame";
import { PageHeader } from "@/components/PageHeader";
import { SettingsGroup } from "@/components/SettingsGroup";
import { AccountSection, AccountsSection, McpCredentialsSection } from "@/features/auth";
import { BackupsSection } from "@/features/backups";
import { ExportImportSection, ReportsSection } from "@/features/import-export";
import { LabelPrintingSection } from "@/features/labels";

export function SettingsPage() {
  return (
    <AppFrame current="settings" destination audience="signed in">
      <PageHeader title="Settings" />
      <AccountSection />
      <AdminOnly>
        <SettingsGroup label="Access">
          <AccountsSection />
          <McpCredentialsSection />
        </SettingsGroup>
        <SettingsGroup label="Labels">
          <LabelPrintingSection />
        </SettingsGroup>
      </AdminOnly>
      <SettingsGroup label="Data">
        <ReportsSection />
        <AdminOnly>
          <ExportImportSection />
          <BackupsSection />
        </AdminOnly>
      </SettingsGroup>
    </AppFrame>
  );
}
