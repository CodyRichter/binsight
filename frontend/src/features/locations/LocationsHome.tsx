import type { ReactNode } from "react";
import { AppFrame } from "@/components/AppFrame";
import { ButtonRow } from "@/components/ButtonRow";
import { countWords } from "@/components/countWords";
import { HomeSections } from "@/components/HomeSections";
import { PageHeader } from "@/components/PageHeader";
import { PageState } from "@/components/PageState";
import { Section } from "@/components/Section";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useAccess } from "@/lib/api/useAccess";
import { AddLocationButton } from "./AddLocationButton";
import { SiteRooms } from "./SiteRooms";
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
  return (
    <>
      <PageHeader
        title={home.name}
        to={`/locations/${home.id}`}
        counts={[countWords(home.item_count, "item")]}
        beside={
          canEdit && (
            <ButtonRow slim>
              <AddLocationButton inside={home} />
            </ButtonRow>
          )
        }
      />
      <HomeSections>
        {lead}
        <SiteRooms site={home} locations={locations} />
        {others.map((site) => (
          <OtherSite key={site.id} site={site} locations={locations} />
        ))}
        {canEdit && (
          <ButtonRow quiet>
            <AddLocationButton quiet />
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
    <AppFrame current="home" destination paneLocation={null}>
      <PageState status={pageStatusOf(tree)} onRetry={() => void tree.refetch()}>
        {tree.data && <Sites locations={tree.data} lead={lead} />}
      </PageState>
    </AppFrame>
  );
}
