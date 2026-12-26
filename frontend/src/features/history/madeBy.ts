import type { HistoryEntry } from "./useItemHistory";

type Maker = Pick<HistoryEntry, "actor" | "username" | "name">;

/** Who made a change, as history shows it: You, a name, or whose Claude it was. */
export function madeBy({ actor, username, name }: Maker, me: string | undefined): string {
  const person = username === me ? "you" : (name ?? username);
  if (actor === "mcp") return person ? `Claude for ${person}` : "Claude";
  if (person === null) return "Someone";
  return username === me ? "You" : person;
}
