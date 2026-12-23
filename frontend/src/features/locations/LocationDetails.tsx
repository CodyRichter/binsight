import { Button, Stack } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { EditableText } from "@/components/EditableText";
import { Section } from "@/components/Section";
import { ItemDetails, ItemShownDetails, useItem, useMakeOwnItem } from "@/features/items";
import { useAccess } from "@/lib/api/useAccess";
import { useChangeLocation } from "./useLocationChanges";
import type { Location } from "./useLocations";

function useSummary(location: Location) {
  const change = useChangeLocation(location);
  const [adding, setAdding] = useState(false);
  const shown = (location.summary || adding) && (
    <EditableText
      value={location.summary ?? ""}
      label="Summary"
      invitation="Add a summary"
      onSave={(summary) => change({ summary })}
      startEditing={adding}
      onLeave={() => setAdding(false)}
    />
  );
  const add = !shown && (
    <Button variant="quiet" leftSection={<IconPlus aria-hidden />} onClick={() => setAdding(true)}>
      Add summary
    </Button>
  );
  return { shown, add };
}

function ChangedDetails({ location }: { location: Location }) {
  const summary = useSummary(location);
  const ownItem = useItem(location.own_item_id ?? "", location.own_item_id !== null);
  const track = useMakeOwnItem(location.id);
  if (location.own_item_id) {
    if (!ownItem.data) return null;
    return <ItemDetails item={ownItem.data} before={summary.shown} others={summary.add} />;
  }
  return (
    <Section title="Details">
      <Stack gap="lg">
        {summary.shown}
        <ButtonRow quiet>
          {summary.add}
          {/* A room or a site can be tracked too, from More, but seldom is something bought. */}
          {location.type !== "site" && location.type !== "room" && (
            <Button variant="quiet" leftSection={<IconPlus aria-hidden />} onClick={track}>
              Track as an item
            </Button>
          )}
        </ButtonRow>
      </Stack>
    </Section>
  );
}

function ShownDetails({ location }: { location: Location }) {
  const ownItem = useItem(location.own_item_id ?? "", location.own_item_id !== null);
  const summary = location.summary && <EditableText value={location.summary} label="Summary" />;
  if (ownItem.data) return <ItemShownDetails item={ownItem.data} before={summary} />;
  return summary ? <Section title="Details">{summary}</Section> : null;
}

/** What is known of a location: its summary, and as an item its brand, price and the rest. */
export function LocationDetails({ location }: { location: Location }) {
  const { canEdit } = useAccess();
  return canEdit ? <ChangedDetails location={location} /> : <ShownDetails location={location} />;
}
