import { Button, Stack } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { EditableText } from "@/components/EditableText";
import {
  ItemShownFacts,
  OtherAttachments,
  OwnItemDetails,
  useItem,
  type Item,
} from "@/features/items";
import { useAccess } from "@/lib/api/useAccess";
import { LocationPhoto } from "./LocationPhoto";
import { useChangeLocation } from "./useLocationChanges";
import type { Location } from "./useLocations";

interface LocationDetailsProps {
  location: Location;
}

/** The files, web links and other photos of the item a location is. */
function Attachments({ location, item }: { location: Location; item: Item }) {
  return (
    <OtherAttachments
      item={item}
      isShown={(each) =>
        each.copies_location_photo ||
        (each.kind === "photo" && each.file_url === location.picture?.url)
      }
    />
  );
}

function ChangedDetails({ location }: LocationDetailsProps) {
  const change = useChangeLocation(location);
  const [adding, setAdding] = useState(false);
  const ownItem = useItem(location.own_item_id ?? "", location.own_item_id !== null);
  const summarized = Boolean(location.summary) || adding;
  const addSummary = summarized ? undefined : () => setAdding(true);
  return (
    <>
      {summarized && (
        <EditableText
          value={location.summary ?? ""}
          label="Summary"
          invitation="Add a summary"
          onSave={(summary) => change({ summary })}
          startEditing={adding}
          onLeave={() => setAdding(false)}
        />
      )}
      {ownItem.data && (
        <OwnItemDetails
          item={ownItem.data}
          attachments={<Attachments location={location} item={ownItem.data} />}
          onAddSummary={addSummary}
        />
      )}
      {!location.own_item_id && addSummary && (
        <ButtonRow quiet>
          <Button variant="quiet" leftSection={<IconPlus aria-hidden />} onClick={addSummary}>
            Add summary
          </Button>
        </ButtonRow>
      )}
    </>
  );
}

function ShownDetails({ location }: LocationDetailsProps) {
  const ownItem = useItem(location.own_item_id ?? "", location.own_item_id !== null);
  return (
    <>
      {location.summary && <EditableText value={location.summary} label="Summary" />}
      {ownItem.data && (
        <>
          <ItemShownFacts item={ownItem.data} rows />
          <Attachments location={location} item={ownItem.data} />
        </>
      )}
    </>
  );
}

/** What is known of a location: its photo, its summary, and as an item its brand and the rest. */
export function LocationDetails({ location }: LocationDetailsProps) {
  const { canEdit } = useAccess();
  return (
    <Stack gap="lg">
      <LocationPhoto location={location} large />
      {canEdit ? <ChangedDetails location={location} /> : <ShownDetails location={location} />}
    </Stack>
  );
}
