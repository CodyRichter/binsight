import { useWindowEvent } from "@mantine/hooks";
import { useContext, useEffect, useState } from "react";
import { PaneHeader } from "@/components/PaneHeader";
import { useAccess } from "@/lib/api/useAccess";
import { TreeBranchesContext } from "./treeBranchesContext";
import { Tree } from "./Tree";
import { ancestorIds, canBeReordered, childrenOf } from "./treeRows";
import { useCurrentRowInView } from "./useCurrentRowInView";
import { useReorderLocation } from "./useLocationChanges";
import { useLocationTree, type Location } from "./useLocations";
import { useOpenBranches } from "./useOpenBranches";
import { usePaneKeyboard } from "./usePaneKeyboard";

function branchesFor(locations: Location[], current: string | null, onItem: boolean): string[] {
  if (current === null && onItem) return [];
  if (current === null) return childrenOf(locations, null).map((site) => site.id);
  const above = ancestorIds(locations, current);
  return onItem ? [current, ...above] : above;
}

interface LocationPaneProps {
  /** Null on the home page, whose sites are open instead, and for an item still being read. */
  current: string | null;
  /** On an item's page, the item, lit among the items in its open location. */
  currentItem?: string;
}

/** Every location as a tree beside a page, with the page's location (or item) lit and its branch open. */
export function LocationPane({ current, currentItem }: LocationPaneProps) {
  const tree = useLocationTree();
  const { canEdit } = useAccess();
  const reorder = useReorderLocation();
  const [reordering, setReordering] = useState(false);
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
  // During a drag, Escape puts the row back and does no more than that.
  const leave = () => {
    if (!pane.current?.querySelector("[data-dragging]")) setReordering(false);
  };
  // Heard before the hover label, which keeps the Escape that closes it to itself.
  useWindowEvent("keydown", ({ key }) => key === "Escape" && leave(), { capture: true });
  return (
    <>
      <PaneHeader
        title="Locations"
        reordering={reordering}
        onReorderingChange={
          canEdit && locations && canBeReordered(locations) ? setReordering : undefined
        }
      />
      <div ref={pane} onKeyDown={onKeyDown}>
        {locations && (
          <Tree
            locations={locations}
            current={reordering ? undefined : (current ?? undefined)}
            currentItem={currentItem}
            branches={branches}
            onReorder={reordering ? reorder : undefined}
            listItems={!reordering}
            compact
          />
        )}
      </div>
    </>
  );
}
