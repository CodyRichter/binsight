import { AdminOnly } from "@/components/AdminOnly";
import { Section } from "@/components/Section";
import { useAccess } from "@/lib/api/useAccess";
import { OthersWithAccess } from "./OthersWithAccess";
import { OwnAccount } from "./OwnAccount";

/** Who can open this home: this account, and for an admin everyone else's and Claude's. */
export function AccessSection() {
  const { account } = useAccess();
  if (!account) return null;
  return (
    <Section title="Access">
      <OwnAccount account={account} />
      <AdminOnly>
        <OthersWithAccess ownId={account.id} />
      </AdminOnly>
    </Section>
  );
}
