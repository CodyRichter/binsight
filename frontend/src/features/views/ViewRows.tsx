import { Button } from "@mantine/core";
import { LoadingShapes } from "@/components/LoadingShapes";
import { PageState, type PageStatus } from "@/components/PageState";
import { useItemSelection } from "@/features/items";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { ListedItems } from "./ListedItems";
import { PutAllBackButton } from "./PutAllBackButton";
import { useViewRows, useViews, type ViewName } from "./useViews";
import { viewAddress } from "./viewAddress";
import { ViewFrame } from "./ViewFrame";
import { viewEmptyFacts, viewEmptyStatements } from "./viewWords";

function shownStatus(status: PageStatus, listed: number): PageStatus {
  return status === "ready" && listed === 0 ? "empty" : status;
}

/** `/views/{view}`: one view's list across the whole home. */
export function ViewRows({ view }: { view: ViewName }) {
  const summary = useViews().data?.find((each) => each.view === view);
  const rows = useViewRows(view);
  const shown = rows.data?.pages.flatMap((page) => page.items) ?? [];
  const selection = useItemSelection(view);
  return (
    <ViewFrame
      title={summary?.title ?? ""}
      count={summary?.count}
      address={viewAddress(view)}
      actions={view === "out" && <PutAllBackButton out={shown} />}
      selectionBar={selection.bar}
    >
      <PageState
        status={shownStatus(pageStatusOf(rows), shown.length)}
        empty={{ statement: viewEmptyStatements[view], fact: viewEmptyFacts[view] }}
        shapes={<LoadingShapes of="rows" />}
        onRetry={() => void rows.refetch()}
      >
        <ListedItems view={view} items={shown} more={rows.hasNextPage} selection={selection} />
        {rows.hasNextPage && (
          <Button variant="quiet" ml="lg" mt="xs" onClick={() => void rows.fetchNextPage()}>
            Show more
          </Button>
        )}
      </PageState>
    </ViewFrame>
  );
}
