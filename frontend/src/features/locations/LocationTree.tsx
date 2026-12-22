import { Button } from "@mantine/core";
import { useContext, useState, type ReactNode } from "react";
import { AppFrame } from "@/components/AppFrame";
import { PageHeader } from "@/components/PageHeader";
import { PageState } from "@/components/PageState";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { AddLocationSheet } from "./AddLocationSheet";
import { countWords } from "@/components/countWords";
import { newLocationType } from "./newLocationType";
import { Tree } from "./Tree";
import { TreeBranchesContext } from "./treeBranchesContext";
import { childrenOf } from "./treeRows";
import { useReorderLocation } from "./useLocationChanges";
import { useCreateLocation, useLocationTree, type Location } from "./useLocations";
import { useAccess } from "@/lib/api/useAccess";

interface LocationTreeProps {
  /** What comes before the sites, such as the items that are out. */
  lead?: ReactNode;
}

interface SitesProps extends LocationTreeProps {
  locations: Location[];
}

function Sites({ locations, lead }: SitesProps) {
  const [adding, setAdding] = useState(false);
  const create = useCreateLocation();
  const reorder = useReorderLocation();
  const { canEdit } = useAccess();
  const branches = useContext(TreeBranchesContext);
  const sites = childrenOf(locations, null);
  const itemCount = sites.reduce((total, site) => total + site.item_count, 0);
  return (
    <>
      <PageHeader
        title="Locations"
        counts={[countWords(sites.length, "site"), countWords(itemCount, "item")]}
        actions={canEdit && <Button onClick={() => setAdding(true)}>Add location</Button>}
      />
      {lead}
      <PageState
        status={sites.length > 0 ? "ready" : "empty"}
        empty={{ statement: "No locations" }}
      >
        <Tree
          locations={locations}
          branches={branches}
          onReorder={canEdit ? reorder : undefined}
          listItems
        />
      </PageState>
      <AddLocationSheet
        opened={adding}
        onAdd={(name) => create({ name, type: newLocationType(undefined), parent_id: null })}
        onClose={() => setAdding(false)}
      />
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
