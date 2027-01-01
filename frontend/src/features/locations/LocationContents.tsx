import { SegmentedControl } from "@mantine/core";
import { useParams } from "react-router";
import { AppPage } from "@/components/AppPage";
import { ContentsAreas } from "@/components/ContentsAreas";
import { LoadingShapes } from "@/components/LoadingShapes";
import { PageState } from "@/components/PageState";
import { useItemSelection, type ItemSelection } from "@/features/items";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useAccess } from "@/lib/api/useAccess";
import { DeletedLocation } from "./DeletedLocation";
import { InsideAdder } from "./InsideAdder";
import { InsideControls } from "./InsideControls";
import { InsideTiles } from "./InsideTiles";
import { LocationDetails } from "./LocationDetails";
import { LocationHeader } from "./LocationHeader";
import { LocationShownHeader } from "./LocationShownHeader";
import { parentPage } from "./parentPage";
import { childrenOf } from "./treeRows";
import { useInside, type InsideScope } from "./useInside";
import { useLocationTree, type Location } from "./useLocations";

interface LocationBodyProps {
  location: Location;
  locations: Location[];
  selection: ItemSelection;
}

const scopes = [
  { label: "Here", value: "here" },
  { label: "Everything inside", value: "everything" },
] satisfies { label: string; value: InsideScope }[];

function LocationBody({ location, locations, selection }: LocationBodyProps) {
  const { canEdit } = useAccess();
  const children = childrenOf(locations, location.id);
  const inside = useInside(location, children);
  const known = canEdit || location.picture || location.summary || location.own_item_id;
  const hasChildren = children.length > 0;
  return (
    <ContentsAreas
      header={
        canEdit ? (
          <LocationHeader location={location} hasChildren={hasChildren} />
        ) : (
          <LocationShownHeader location={location} />
        )
      }
      details={known && <LocationDetails location={location} />}
      count={inside.count}
      words={inside.words}
      filter={
        location.item_count > location.direct_item_count && (
          <SegmentedControl data={scopes} value={inside.scope} onChange={inside.setScope} />
        )
      }
      controls={
        <InsideControls hasItems={Boolean(inside.items.data?.length)} selection={selection} />
      }
    >
      <InsideAdder
        location={location}
        locations={locations}
        empty={location.item_count === 0 && !hasChildren}
      />
      <PageState
        status={pageStatusOf(inside.items)}
        shapes={<LoadingShapes of="tiles" count={children.length + location.direct_item_count} />}
        onRetry={() => void inside.items.refetch()}
      >
        {inside.items.data && (
          <InsideTiles
            key={inside.scope}
            location={location}
            locations={inside.locations}
            items={inside.items.data}
            select={selection.select}
          />
        )}
      </PageState>
    </ContentsAreas>
  );
}

/** A location's page: what it is and what is known of it, and what is inside it. */
export function LocationView({ id }: { id: string }) {
  const tree = useLocationTree();
  const selection = useItemSelection(id, id);
  const location = tree.data?.find((candidate) => candidate.id === id);
  if (tree.data && !location) return <DeletedLocation id={id} />;
  return (
    <AppPage
      current="home"
      parent={parentPage(location)}
      addTo={location?.id}
      paneLocation={id}
      selectionBar={selection.bar}
      loading={pageStatusOf(tree) === "loading"}
      shapes={<LoadingShapes of="location" />}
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
    </AppPage>
  );
}

export function LocationContents() {
  const { id = "" } = useParams();
  return <LocationView id={id} />;
}
