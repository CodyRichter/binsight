import type { components } from "@/types/api.generated";
import type { Item } from "./useItems";

type ItemsStatus = components["schemas"]["ItemsStatus"];

/** The status given to items: taken, by someone or not, put back, missing or retired. */
export interface NewStatus {
  status: ItemsStatus["status"];
  out_with?: string;
}

export const taken: NewStatus = { status: "out" };
export const putBack: NewStatus = { status: "in_place" };

const archived: Item["status"][] = ["sold", "given_away", "thrown_away"];

const markedWords: Partial<Record<Item["status"], string>> = {
  missing: "missing",
  sold: "sold",
  given_away: "given away",
  thrown_away: "thrown away",
};

export function isArchived(item: Pick<Item, "status">): boolean {
  return archived.includes(item.status);
}

/** The item as it is once it has the status, to show before the answer. */
export function withStatus(item: Item, { status, out_with }: NewStatus): Item {
  const now = new Date().toISOString();
  const retiredAt = isArchived(item) ? item.retired_at : now;
  return {
    ...item,
    status,
    out_with: out_with ?? null,
    out_at: status === "out" ? now : null,
    retired_at: isArchived({ status }) ? retiredAt : null,
  };
}

/** What a toast says of an item, or of a count of them, given a status. */
export function statusMessage(what: string, change: NewStatus, several = false): string {
  if (change.out_with) return `${what} ${several ? "are" : "is"} out with ${change.out_with}`;
  if (change.status === "out") return `Took ${what}`;
  if (change.status === "in_place") return `Put back ${what}`;
  return `Marked ${what} ${markedWords[change.status]}`;
}
