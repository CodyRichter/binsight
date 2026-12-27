import { IconPlugConnected, IconUser } from "@tabler/icons-react";
import { Mark } from "@/components/Mark";
import { PersonMark } from "@/features/auth";
import type { HistoryEntry } from "./useItemHistory";

type Maker = Pick<HistoryEntry, "actor" | "username" | "name" | "photo_url">;

/** Stands for who made a change: the person, also when their Claude did, or an icon for nobody known. */
export function MakerMark({ maker }: { maker: Maker }) {
  const { actor, username, name, photo_url: url } = maker;
  if (username === null) {
    const Icon = actor === "mcp" ? IconPlugConnected : IconUser;
    return (
      <Mark size="small">
        <Icon size={16} />
      </Mark>
    );
  }
  const photo = url === null ? null : { url, preview: null };
  return <PersonMark size="small" person={{ username, name, photo }} />;
}
