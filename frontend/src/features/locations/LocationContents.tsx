import { useParams } from "react-router";
import { AppFrame } from "@/components/AppFrame";
import { ContentsColumns } from "@/components/ContentsColumns";
import { PageState } from "@/components/PageState";
import { useItemSelection, type ItemSelection } from "@/features/items";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useAccess } from "@/lib/api/useAccess";
import { DeletedLocation } from "./DeletedLocation";
import { LocationDetails } from "./LocationDetails";
import { LocationHeader } from "./LocationHeader";
import { LocationHome } from "./LocationHome";
import { LocationInside } from "./LocationInside";
import { LocationPicture } from "./LocationPicture";
import { LocationShownHeader } from "./LocationShownHeader";
import { parentPage } from "./parentPage";
import { childrenOf } from "./treeRows";
import { useLocationTree, type Location } from "./useLocations";

interface LocationBodyProps {
  location: Location;
  locations: Location[];
  selection: ItemSelection;
}

function LocationBody({ location, locations, selection }: LocationBodyProps) {
  const { canEdit } = useAccess();
  const inside = childrenOf(locations, location.id);
  return (
    <>
      {canEdit ? (
        <LocationHeader location={location} hasChildren={inside.length > 0} />
      ) : (
        <LocationShownHeader location={location} />
      )}
      <ContentsColumns
        home={location.parent_id && <LocationHome location={location} />}
        inside={<LocationInside location={location} inside={inside} selection={selection} />}
        photo={
          (location.picture_url || location.own_item_id) && <LocationPicture location={location} />
        }
        details={<LocationDetails location={location} />}
      />
    </>
  );
}

/** A location's page: its header, what is inside it, and what is known of it. */
export function LocationView({ id }: { id: string }) {
  const tree = useLocationTree();
  const selection = useItemSelection(id, id);
  const location = tree.data?.find((candidate) => candidate.id === id);
  if (tree.data && !location) return <DeletedLocation id={id} />;
  return (
    <AppFrame
      current="home"
      parent={parentPage(location)}
      addTo={location?.id}
      paneLocation={location?.id}
      selectionBar={selection.bar}
    >
      <PageState status={pageStatusOf(tree)} standalone onRetry={() => void tree.refetch()}>
        {location && tree.data && (
          <LocationBody
            key={location.id}
            location={location}
            locations={tree.data}
            selection={selection}
          />
        )}
      </PageState>
    </AppFrame>
  );
}

export function LocationContents() {
  const { id = "" } = useParams();
  return <LocationView id={id} />;
}
