import { OwnAccount, OwnAgents } from "@/features/auth";
import { InsuranceSection } from "@/features/import-export";

export function SettingsPage() {
  return (
    <OwnAccount>
      <OwnAgents />
      <InsuranceSection />
    </OwnAccount>
  );
}
