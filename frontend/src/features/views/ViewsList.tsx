import { AppFrame } from "@/components/AppFrame";
import { ListSection } from "@/components/ListSection";
import { PageHeader } from "@/components/PageHeader";
import { PageLead } from "@/components/PageLead";
import { PageState } from "@/components/PageState";
import { ViewRow } from "@/components/ViewRow";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useViews } from "./useViews";
import { viewIcons } from "./viewWords";

/** `/views`: every view with its count. */
export function ViewsList() {
  const views = useViews();
  return (
    <AppFrame current="views" destination>
      <PageLead header={<PageHeader title="Views" />} />
      <PageState status={pageStatusOf(views)} onRetry={() => void views.refetch()}>
        <ListSection>
          {(views.data ?? []).map((view) => (
            <ViewRow
              key={view.view}
              name={view.title}
              icon={viewIcons[view.view]}
              count={view.count}
              to={`/views/${view.view}`}
            />
          ))}
        </ListSection>
      </PageState>
    </AppFrame>
  );
}
