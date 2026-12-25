import { Button } from "@mantine/core";
import { AppPage } from "@/components/AppPage";
import { ListSection } from "@/components/ListSection";
import { LoadingShapes } from "@/components/LoadingShapes";
import { PageHeader } from "@/components/PageHeader";
import { PageLead } from "@/components/PageLead";
import { PageState } from "@/components/PageState";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { InboxRow } from "./InboxRow";
import { useInbox, useInboxCount } from "./useInbox";
import { useItemSelection } from "./useItemSelection";

function countLine(count: number | undefined): string[] {
  if (count === undefined) return [];
  return [count === 1 ? "1 item" : `${count} items`];
}

/** The inbox: every item still missing a name or a home location, with its path. */
export function InboxList() {
  const inbox = useInbox();
  const count = useInboxCount();
  const items = inbox.data?.pages.flatMap((page) => page.items) ?? [];
  const status = pageStatusOf(inbox);
  const selection = useItemSelection("inbox");
  return (
    <AppPage current="inbox" destination selectionBar={selection.bar}>
      <PageLead header={<PageHeader title="Inbox" counts={countLine(count)} />} />
      <PageState
        status={status === "ready" && items.length === 0 ? "empty" : status}
        empty={{ statement: "The inbox is empty" }}
        shapes={<LoadingShapes of="rows" />}
        onRetry={() => void inbox.refetch()}
      >
        <ListSection>
          {items.map((item) => (
            <InboxRow key={item.id} item={item} select={selection.select?.(item)} />
          ))}
        </ListSection>
        {inbox.hasNextPage && (
          <Button variant="quiet" ml="lg" mt="xs" onClick={() => void inbox.fetchNextPage()}>
            Show more
          </Button>
        )}
      </PageState>
    </AppPage>
  );
}
