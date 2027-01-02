import type { HistoryEntry } from "./useItemHistory";

type Maker = Pick<HistoryEntry, "actor" | "username" | "name">;

/** Who made a change, as history shows it: You or a name, and whether their AI Agent did it. */
export function madeBy({ actor, username, name }: Maker, me: string | undefined): string {
  if (username === null) return actor === "mcp" ? "AI Agent" : "Someone";
  const person = username === me ? "You" : (name ?? username);
  return actor === "mcp" ? `${person} (AI Agent)` : person;
}
