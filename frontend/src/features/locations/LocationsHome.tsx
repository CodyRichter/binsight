import type { ReactNode } from "react";
import { AppPage } from "@/components/AppPage";
import { ButtonRow } from "@/components/ButtonRow";
import { countWords } from "@/components/countWords";
import { HomeSections } from "@/components/HomeSections";
import { LoadingShapes } from "@/components/LoadingShapes";
import { PageHeader } from "@/components/PageHeader";
import { PageState } from "@/components/PageState";
import { Section } from "@/components/Section";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useAccess } from "@/lib/api/useAccess";
import { AddLocationButton } from "./AddLocationButton";
import { RoomSuggestions } from "./RoomSuggestions";
import { SiteRooms } from "./SiteRooms";
import { isNewHome, suggestedRooms } from "./suggestedRooms";
import { childrenOf } from "./treeRows";
import { useLocationTree, type Location } from "./useLocations";

interface LocationsHomeProps {
  /** What comes before the rooms, such as the items that are out. */
  lead: ReactNode;
}

function OtherSite({ site, locations }: { site: Location; locations: Location[] }) {
  const { canEdit } = useAccess();
  return (
    <Section
      large
      title={site.name}
      to={`/locations/${site.id}`}
      count={countWords(site.item_count, "item")}
      controls={
        canEdit && (
          <ButtonRow slim>
            <AddLocationButton inside={site} />
          </ButtonRow>
        )
      }
    >
      <HomeSections>
        <SiteRooms site={site} locations={locations} nested />
      </HomeSections>
    </Section>
  );
}

function Sites({ locations, lead }: LocationsHomeProps & { locations: Location[] }) {
  const { canEdit } = useAccess();
  const sites = childrenOf(locations, null);
  if (sites.length === 0) {
    return (
      <>
        <PageHeader title="Home" actions={canEdit && <AddLocationButton />} />
        <PageState status="empty" empty={{ statement: "No locations" }} />
      </>
    );
  }
  const [home, ...others] = sites;
  const rooms = suggestedRooms(locations, home);
  const suggesting = canEdit && rooms.length > 0 && isNewHome(locations, home);
  return (
    <>
      <PageHeader
        title={home.name}
        to={`/locations/${home.id}`}
        counts={[countWords(home.item_count, "item")]}
        beside={
          canEdit && (
            <ButtonRow slim>
              <AddLocationButton inside={home} suggestions={suggesting ? [] : rooms} />
            </ButtonRow>
          )
        }
      />
      <HomeSections>
        {lead}
        <SiteRooms site={home} locations={locations} />
        {suggesting && <RoomSuggestions home={home} names={rooms} />}
        {others.map((site) => (
          <OtherSite key={site.id} site={site} locations={locations} />
        ))}
        {canEdit && (
          <ButtonRow quiet>
            <AddLocationButton variant="quiet" />
          </ButtonRow>
        )}
      </HomeSections>
    </>
  );
}

/** The home page: the first site's rooms as photos, then every other site's. */
export function LocationsHome({ lead }: LocationsHomeProps) {
  const tree = useLocationTree();
  return (
    <AppPage
      current="home"
      destination
      paneLocation={null}
      loading={pageStatusOf(tree) === "loading"}
      shapes={<LoadingShapes of="home" />}
    >
      <PageState status={pageStatusOf(tree)} onRetry={() => void tree.refetch()}>
        {tree.data && <Sites locations={tree.data} lead={lead} />}
      </PageState>
    </AppPage>
  );
}
