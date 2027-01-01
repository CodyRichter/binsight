import { Navigate } from "react-router";
import { AppPage } from "@/components/AppPage";
import { LoadingShapes } from "@/components/LoadingShapes";
import { PageState } from "@/components/PageState";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useViews } from "./useViews";
import { viewAddress } from "./viewAddress";

/** `/views`: opens the first view with something in it, or Out when none has. */
export function FirstView() {
  const views = useViews();
  if (views.data) {
    const first = views.data.find((each) => each.count > 0)?.view ?? "out";
    return <Navigate to={viewAddress(first)} replace />;
  }
  return (
    <AppPage current="views" destination>
      <PageState
        status={pageStatusOf(views)}
        shapes={<LoadingShapes of="rows" />}
        onRetry={() => void views.refetch()}
      >
        {null}
      </PageState>
    </AppPage>
  );
}
