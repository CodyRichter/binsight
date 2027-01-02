import { IconRobot, IconUser } from "@tabler/icons-react";
import { Mark } from "@/components/Mark";
import { PersonMark } from "@/components/PersonMark";
import type { HistoryEntry } from "./useItemHistory";

type Maker = Pick<HistoryEntry, "actor" | "username" | "name" | "photo_url">;

/** Stands for who made a change: the person, also when their AI Agent did, or an icon for nobody known. */
export function MakerMark({ maker }: { maker: Maker }) {
  const { actor, username, name, photo_url: url } = maker;
  if (username === null) {
    const Icon = actor === "mcp" ? IconRobot : IconUser;
    return (
      <Mark size="small">
        <Icon size={16} />
      </Mark>
    );
  }
  const photo = url === null ? null : { url, preview: null };
  return <PersonMark size="small" person={{ username, name, photo }} />;
}
