import { timeAgo } from "@/components/timeAgo";
import { dateText } from "@/features/items";
import type { ViewItem, ViewName } from "./useViews";

function ago(at: string | null): string | undefined {
  return at ? timeAgo(new Date(at)) : undefined;
}

/** Why a view lists an item, where its title or the day it stands under does not say. */
export function listedReason(view: ViewName, item: ViewItem): string | undefined {
  if (view === "out") return ago(item.out_at);
  if (view === "missing") return ago(item.since);
  if (view === "archive") return ago(item.retired_at);
  if (view === "warranty-ending") return `Ends ${dateText(item.warranty_ends)}`;
  if (view === "recently-moved") {
    const from = item.moved_from && `from ${item.moved_from}`;
    return [from, ago(item.since)].filter(Boolean).join(", ");
  }
  return undefined;
}
