import { IconPackage } from "@tabler/icons-react";
import { NameField } from "@/components/NameField";
import { Path } from "@/components/Path";
import { PhotoTile } from "@/components/PhotoTile";
import { pathFromRoom, pathSegments, useRename, type RowSelect } from "@/features/items";
import { useAccess } from "@/lib/api/useAccess";
import type { ViewItem } from "./useViews";

/** An item with no name, its photo large enough to tell what it is, over a field for its name. */
export function UnnamedTile({ item, select }: { item: ViewItem; select?: RowSelect }) {
  const { canEdit } = useAccess();
  const rename = useRename();
  const path = pathFromRoom(item.path);
  if (rename.changing) return null;
  return (
    <PhotoTile
      name={null}
      to={`/items/${item.id}`}
      photos={item.photo ? [item.photo] : []}
      icon={<IconPackage aria-hidden size={32} />}
      select={select}
      nameField={canEdit && <NameField onName={(name) => rename.act(item, name)} />}
    >
      {path.length > 0 ? <Path segments={pathSegments(path)} /> : <span>No location</span>}
    </PhotoTile>
  );
}
