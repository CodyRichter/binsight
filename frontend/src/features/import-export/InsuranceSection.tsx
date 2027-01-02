import { ListSection } from "@/components/ListSection";
import { settingTitles } from "@/components/settingsPages";
import { useAccess } from "@/lib/api/useAccess";
import { InsuranceRow } from "./InsuranceRow";

/** The one thing in Data that Edit may have, under their own account; a View account has none. */
export function InsuranceSection() {
  if (!useAccess().canEdit) return null;
  return (
    <ListSection title={settingTitles.data}>
      <InsuranceRow />
    </ListSection>
  );
}
