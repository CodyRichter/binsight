import { HistoryLines } from "@/components/HistoryLines";
import { PageState } from "@/components/PageState";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useAccess } from "@/lib/api/useAccess";
import { madeBy } from "./madeBy";
import { MakerMark } from "./MakerMark";
import { useItemHistory } from "./useItemHistory";
import { whatHappened } from "./whatHappened";

export function ItemHistory({ itemId }: { itemId: string }) {
  const history = useItemHistory(itemId);
  const { account } = useAccess();
  const lines = (history.data ?? []).map((entry) => ({
    id: entry.id,
    happened: whatHappened(entry, itemId),
    at: new Date(entry.at),
    by: madeBy(entry, account?.username),
    mark: <MakerMark maker={entry} />,
  }));
  return (
    <PageState part status={pageStatusOf(history)} onRetry={() => void history.refetch()}>
      <HistoryLines lines={lines} />
    </PageState>
  );
}
