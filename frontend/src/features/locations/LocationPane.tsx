import { useContext, useEffect, useRef } from "react";
import { useAccess } from "@/lib/api/useAccess";
import { TreeBranchesContext } from "./treeBranchesContext";
import { Tree } from "./Tree";
import { ancestorIds, childrenOf } from "./treeRows";
import { useReorderLocation } from "./useLocationChanges";
import { useLocationTree, type Location } from "./useLocations";
import { useOpenBranches } from "./useOpenBranches";
import { usePaneKeyboard } from "./usePaneKeyboard";

function branchesFor(locations: Location[], current: string | null, onItem: boolean): string[] {
  if (current === null) return childrenOf(locations, null).map((site) => site.id);
  const above = ancestorIds(locations, current);
  return onItem ? [current, ...above] : above;
}

/** Brings the current location's row into view once per location, after its branch opens. */
function useCurrentRowInView(current: string | null) {
  const pane = useRef<HTMLDivElement>(null);
  const shownFor = useRef<string | null>(null);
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
  /** Null on the home page, whose sites are open instead. */
  current: string | null;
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
    openAll(branchesFor(locations, current, currentItem !== undefined));
  }, [locations, current, currentItem, openAll]);
  const pane = useCurrentRowInView(currentItem ?? current);
  const onKeyDown = usePaneKeyboard(pane);
  return (
    <div ref={pane} onKeyDown={onKeyDown}>
      {locations && (
        <Tree
          locations={locations}
          current={current ?? undefined}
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
