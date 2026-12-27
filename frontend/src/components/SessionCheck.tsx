import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useAuthStatus } from "@/lib/api/useAuthStatus";
import { gateAddress } from "@/lib/returnAddress";
import { PageState } from "./PageState";

interface SessionCheckProps {
  /** What shows while waiting, for the session or for what the page is about. */
  shapes?: ReactNode;
  /** Whether the page is still waiting for what it is about. */
  loading?: boolean;
  children: ReactNode;
}

/** Shows a page only to someone signed in; anyone else is sent to the Gate, and back after. */
export function SessionCheck({ shapes, loading, children }: SessionCheckProps) {
  const status = useAuthStatus();
  const { pathname, search, hash } = useLocation();
  if (status.data && !status.data.account) {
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
