import { useContext, useEffect, useRef } from "react";
import { useAccess } from "@/lib/api/useAccess";
import { TreeBranchesContext } from "./treeBranchesContext";
import { Tree } from "./Tree";
import { ancestorIds } from "./treeRows";
import { useReorderLocation } from "./useLocationChanges";
import { useLocationTree } from "./useLocations";
import { useOpenBranches } from "./useOpenBranches";
import { usePaneKeyboard } from "./usePaneKeyboard";

/** Brings the current location's row into view once per location, after its branch opens. */
function useCurrentRowInView(current: string) {
  const pane = useRef<HTMLDivElement>(null);
  const shownFor = useRef<string>(undefined);
  useEffect(() => {
    if (shownFor.current === current) return;
    const row = pane.current?.querySelector('[aria-current="page"]');
    if (!row) return;
    row.scrollIntoView({ block: "nearest" });
    shownFor.current = current;
  });
  return pane;
}

interface LocationPaneProps {
  current: string;
  /** On an item's page, the item, lit among the items in its open location. */
  currentItem?: string;
}

/** Every location as a tree beside a page, with the page's location (or item) lit and its branch open. */
export function LocationPane({ current, currentItem }: LocationPaneProps) {
  const tree = useLocationTree();
  const { canEdit } = useAccess();
  const reorder = useReorderLocation();
  const ownBranches = useOpenBranches();
  const branches = useContext(TreeBranchesContext) ?? ownBranches;
  const { openAll } = branches;
  const locations = tree.data;
  useEffect(() => {
    if (!locations) return;
    const above = ancestorIds(locations, current);
    openAll(currentItem ? [current, ...above] : above);
  }, [locations, current, currentItem, openAll]);
  const pane = useCurrentRowInView(currentItem ?? current);
  const onKeyDown = usePaneKeyboard(pane);
  return (
    <div ref={pane} onKeyDown={onKeyDown}>
      {locations && (
        <Tree
          locations={locations}
          current={current}
          currentItem={currentItem}
          branches={branches}
          onReorder={canEdit ? reorder : undefined}
          listItems
          compact
        />
      )}
    </div>
  );
}
