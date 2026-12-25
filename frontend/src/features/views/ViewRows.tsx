import { Button } from "@mantine/core";
import { AppPage } from "@/components/AppPage";
import { ListSection } from "@/components/ListSection";
import { LoadingShapes } from "@/components/LoadingShapes";
import { PageLead } from "@/components/PageLead";
import { PageState } from "@/components/PageState";
import { timeAgo } from "@/components/timeAgo";
import { ItemListRow, MergeButton, useItemSelection, type Item } from "@/features/items";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useViewRows, type ViewName } from "./useViews";
import { ViewHeader } from "./ViewHeader";
import { viewEmptyStatements } from "./viewWords";

function since(view: ViewName, item: Item): string | undefined {
  // The badge already says out or sold; the row adds how long ago.
  if (view !== "out" && view !== "archive") return undefined;
  const at = view === "out" ? item.out_at : item.retired_at;
  return at ? timeAgo(new Date(at)) : undefined;
}

/** `/views/{view}`: one view's list across the whole home. */
export function ViewRows({ view }: { view: ViewName }) {
  const rows = useViewRows(view);
  const shown = rows.data?.pages.flatMap((page) => page.items) ?? [];
  const status = pageStatusOf(rows);
  const selection = useItemSelection(view);
  return (
    <AppPage
      current="views"
      currentView={`/views/${view}`}
      parent="/views"
      selectionBar={selection.bar}
    >
      <PageLead header={<ViewHeader view={view} listed={shown} />} />
      <PageState
        status={status === "ready" && shown.length === 0 ? "empty" : status}
        empty={{ statement: viewEmptyStatements[view] }}
        shapes={<LoadingShapes of="rows" />}
        onRetry={() => void rows.refetch()}
      >
        <ListSection>
          {shown.map((item) => (
            <ItemListRow
              key={item.id}
              item={item}
              showPath
              since={since(view, item)}
              select={selection.select?.(item)}
              action={view === "possible-duplicates" && <MergeButton item={item} />}
            />
          ))}
        </ListSection>
        {rows.hasNextPage && (
          <Button variant="quiet" ml="lg" mt="xs" onClick={() => void rows.fetchNextPage()}>
            Show more
          </Button>
        )}
      </PageState>
    </AppPage>
  );
}
