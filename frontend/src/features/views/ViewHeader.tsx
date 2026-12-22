import { PageHeader } from "@/components/PageHeader";
import type { Item } from "@/features/items";
import { PutAllBackButton } from "./PutAllBackButton";
import { useViews, type ViewName } from "./useViews";

interface ViewHeaderProps {
  view: ViewName;
  /** What the view lists so far. */
  listed: Item[];
}

function countLine(count: number | undefined): string[] {
  if (count === undefined) return [];
  return [`${count} item${count === 1 ? "" : "s"}`];
}

/** A view's title and count, with Put all back for the items that are out. */
export function ViewHeader({ view, listed }: ViewHeaderProps) {
  const summary = useViews().data?.find((each) => each.view === view);
  return (
    <PageHeader
      title={summary?.title ?? ""}
      counts={countLine(summary?.count)}
      actions={view === "out" && <PutAllBackButton out={listed} />}
    />
  );
}
