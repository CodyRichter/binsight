import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useAccess } from "@/lib/api/useAccess";
import { useAuthStatus } from "@/lib/api/useAuthStatus";
import { gateAddress } from "@/lib/returnAddress";
import { PageState } from "./PageState";

/** Who a page is for: anyone, unless it needs a signed-in account or an admin. */
export type PageAudience = "anyone" | "signed in" | "admin";

interface SessionCheckProps {
  audience: PageAudience;
  /** What shows while waiting, for the session or for what the page is about. */
  shapes?: ReactNode;
  /** Whether the page is still waiting for what it is about. */
  loading?: boolean;
  children: ReactNode;
}

export function SessionCheck({ audience, shapes, loading, children }: SessionCheckProps) {
  const status = useAuthStatus();
  const { canView, isAdmin } = useAccess();
  const { pathname, search, hash } = useLocation();
  const shut = (audience === "signed in" && !canView) || (audience === "admin" && !isAdmin);
  if (status.data && (status.data.setup_needed || shut)) {
    return <Navigate replace to={gateAddress(pathname + search + hash)} />;
  }
  return (
    <PageState
      status={status.data && loading ? "loading" : pageStatusOf(status)}
      shapes={shapes}
      onRetry={() => void status.refetch()}
    >
      {children}
    </PageState>
  );
}
