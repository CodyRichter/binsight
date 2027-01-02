import { AdminPage } from "@/components/AdminPage";
import { AgentSettings } from "@/features/auth";

export function AgentsPage() {
  return (
    <AdminPage>
      <AgentSettings />
    </AdminPage>
  );
}
