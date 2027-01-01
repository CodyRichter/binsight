import { Button } from "@mantine/core";
import { ListSection } from "@/components/ListSection";
import { LoadingShapes } from "@/components/LoadingShapes";
import { PageState } from "@/components/PageState";
import { ItemListRow, pathFromRoom, useItemSelection } from "@/features/items";
import { useSearchResults } from "@/features/search";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { categoryAddress } from "./viewAddress";
import { ViewFrame } from "./ViewFrame";

/** `/views/category/{category}`: everything in one category, wherever it is. */
export function CategoryRows({ category }: { category: string }) {
  const results = useSearchResults({ query: "", category });
  // The last category's items stay until this one's arrive, and are not under this one's name.
  const pages = results.isPlaceholderData ? [] : (results.data?.pages ?? []);
  const items = pages
    .flatMap((page) => page.results)
    .flatMap((result) => (result.kind === "item" ? [result.item] : []));
  const status = results.isPlaceholderData ? "loading" : pageStatusOf(results);
  const selection = useItemSelection(category);
  return (
    <ViewFrame
      title={category}
      count={pages[0]?.count}
      address={categoryAddress(category)}
      category={category}
      selectionBar={selection.bar}
    >
      <PageState
        status={status === "ready" && items.length === 0 ? "empty" : status}
        empty={{ statement: `Nothing is in "${category}"` }}
        shapes={<LoadingShapes of="rows" />}
        onRetry={() => void results.refetch()}
      >
        <ListSection columns>
          {items.map((item) => (
            <ItemListRow
              key={item.id}
              item={item}
              path={pathFromRoom(item.path)}
              select={selection.select?.(item)}
            />
          ))}
        </ListSection>
        {results.hasNextPage && (
          <Button variant="quiet" ml="lg" mt="xs" onClick={() => void results.fetchNextPage()}>
            Show more
          </Button>
        )}
      </PageState>
    </ViewFrame>
  );
}
