import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAccess } from "@/lib/api/useAccess";
import { AppPage } from "./AppPage";
import { ownAccountAddress } from "./settingsPages";

/** A page only an admin has; anyone else who opens its address goes to their own account. */
export function AdminPage({ children }: { children: ReactNode }) {
  const { account, isAdmin } = useAccess();
  if (isAdmin) return children;
  if (account) return <Navigate replace to={ownAccountAddress} />;
  // Waiting to know who this is, or signed out, which the page itself answers with the Gate.
  return (
    <AppPage current="settings" destination>
      {null}
    </AppPage>
  );
}
