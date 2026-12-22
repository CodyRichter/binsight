import { useContext, type ReactNode } from "react";
import { AppFrame } from "@/components/AppFrame";
import { PageHeader } from "@/components/PageHeader";
import { PageState } from "@/components/PageState";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { AddLocationButton } from "./AddLocationButton";
import { countWords } from "@/components/countWords";
import { Tree } from "./Tree";
import { TreeBranchesContext } from "./treeBranchesContext";
import { childrenOf } from "./treeRows";
import { useLocationTree, type Location } from "./useLocations";
import { useAccess } from "@/lib/api/useAccess";

interface LocationTreeProps {
  /** What comes before the sites, such as the items that are out. */
  lead?: ReactNode;
}

interface SitesProps extends LocationTreeProps {
  locations: Location[];
}

function Sites({ locations, lead }: SitesProps) {
  const { canEdit } = useAccess();
  const branches = useContext(TreeBranchesContext);
  const sites = childrenOf(locations, null);
  const itemCount = sites.reduce((total, site) => total + site.item_count, 0);
  return (
    <>
      <PageHeader
        title="Locations"
        counts={[countWords(sites.length, "site"), countWords(itemCount, "item")]}
        actions={canEdit && <AddLocationButton />}
      />
      {lead}
      <PageState
        status={sites.length > 0 ? "ready" : "empty"}
        empty={{ statement: "No locations" }}
      >
        <Tree locations={locations} branches={branches} listItems />
      </PageState>
    </>
  );
}

export function LocationTree({ lead }: LocationTreeProps) {
  const tree = useLocationTree();
  return (
    <AppFrame current="home" destination>
      <PageState status={pageStatusOf(tree)} onRetry={() => void tree.refetch()}>
        {tree.data && <Sites locations={tree.data} lead={lead} />}
      </PageState>
    </AppFrame>
  );
}
