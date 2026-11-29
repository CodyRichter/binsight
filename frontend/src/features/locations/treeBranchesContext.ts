import { createContext } from "react";
import type { OpenBranches } from "./useOpenBranches";

// Held above the routes, so the branches opened on / or in the pane stay open from page to page.
export const TreeBranchesContext = createContext<OpenBranches | undefined>(undefined);
