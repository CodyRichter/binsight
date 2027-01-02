import { AdminPage } from "@/components/AdminPage";
import { PeopleSettings } from "@/features/auth";

export function PeoplePage() {
  return (
    <AdminPage>
      <PeopleSettings />
    </AdminPage>
  );
}
