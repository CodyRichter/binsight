import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { ErrorBoundary } from "./ErrorBoundary";
import { useFramePage, type FramePage } from "./framePage";
import { SessionCheck, type PageAudience } from "./SessionCheck";

interface AppPageProps extends FramePage {
  /** Who may open the page; anyone, by default, sees it read-only when signed out. */
  audience?: PageAudience;
  /** What shows while there is nothing of the page yet, when it is slow to come. */
  shapes?: ReactNode;
  /** Whether the page is still waiting for what it is about. */
  loading?: boolean;
  children: ReactNode;
}

/** A page inside the app's frame: what it tells the frame, and its content. */
export function AppPage({ audience = "anyone", shapes, loading, children, ...page }: AppPageProps) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  useFramePage(page);
  return (
    // Inside the page, so the frame keeps what the page told it when the content fails.
    <ErrorBoundary
      resetKey={pathname + search}
      onGoHome={() => navigate(page.parent ?? "/")}
      onScan={() => navigate("/scan")}
    >
      <SessionCheck audience={audience} shapes={shapes} loading={loading}>
        {children}
      </SessionCheck>
    </ErrorBoundary>
  );
}
