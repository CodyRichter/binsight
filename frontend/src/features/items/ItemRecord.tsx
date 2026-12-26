import { useParams } from "react-router";
import { AppPage } from "@/components/AppPage";
import { LoadingShapes } from "@/components/LoadingShapes";
import { PageState } from "@/components/PageState";
import { RecordColumns } from "@/components/RecordColumns";
import { ItemHistory } from "@/features/history";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useAccess } from "@/lib/api/useAccess";
import { ItemDetails } from "./ItemDetails";
import { ItemHeader } from "./ItemHeader";
import { ItemHome } from "./ItemHome";
import { ItemPictures } from "./ItemPictures";
import { ItemShownDetails } from "./ItemShownDetails";
import { ItemShownHeader } from "./ItemShownHeader";
import { useItem, type Item } from "./useItems";

function ItemBody({ item }: { item: Item }) {
  const { canEdit, canView } = useAccess();
  const pictured = Boolean(item.photo_url) || (canEdit && !item.deleted_at);
  return (
    <>
      {canEdit ? <ItemHeader item={item} /> : <ItemShownHeader item={item} />}
      <RecordColumns
        picture={pictured && <ItemPictures item={item} />}
        facts={
          <>
            <ItemHome item={item} />
            {canEdit && !item.deleted_at ? (
              <ItemDetails item={item} />
            ) : (
              <ItemShownDetails item={item} />
            )}
            {canView && <ItemHistory itemId={item.id} />}
          </>
        }
      />
    </>
  );
}

export function ItemRecord() {
  const { id = "" } = useParams();
  const item = useItem(id);
  const home = item.data?.home_location_id;
  const inInbox = item.data !== undefined && !home;
  return (
    <AppPage
      current="home"
      parent={home ? `/locations/${home}` : "/"}
      // Until its location is read the pane stays as it is, lighting the item if its row shows.
      paneLocation={inInbox ? undefined : (home ?? null)}
      paneItem={id}
      loading={pageStatusOf(item) === "loading"}
      shapes={<LoadingShapes of="item" />}
    >
      <PageState status={pageStatusOf(item)} onRetry={() => void item.refetch()}>
        {item.data && <ItemBody key={item.data.id} item={item.data} />}
      </PageState>
    </AppPage>
  );
}
