import type { ReactNode } from "react";
import { TreeBranchesContext } from "./treeBranchesContext";
import { useOpenBranches } from "./useOpenBranches";

/** Keeps the location tree's open branches, on / and in the pane, while the owner moves between pages. */
export function TreeBranches({ children }: { children: ReactNode }) {
  return (
    <TreeBranchesContext.Provider value={useOpenBranches()}>
      {children}
    </TreeBranchesContext.Provider>
  );
}
