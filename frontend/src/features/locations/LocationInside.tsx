import { Button, SegmentedControl } from "@mantine/core";
import { useState } from "react";
import { countWords } from "@/components/countWords";
import { PageState } from "@/components/PageState";
import { Section } from "@/components/Section";
import { useTouch } from "@/components/useTouch";
import { useLocationItems, type ItemSelection } from "@/features/items";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { InsideTiles } from "./InsideTiles";
import type { Location } from "./useLocations";

interface LocationInsideProps {
  location: Location;
  /** The locations directly inside it. */
  inside: Location[];
  selection: ItemSelection;
}

const scopes = [
  { label: "Here", value: "here" },
  { label: "Everything inside", value: "inside" },
];

function insideWords(location: Location, locationCount: number, itemCount: number): string {
  if (locationCount === 0 && itemCount === 0) return `This ${location.type} is empty`;
  const words = [];
  if (locationCount > 0) words.push(countWords(locationCount, "location"));
  if (itemCount > 0) words.push(countWords(itemCount, "item"));
  return words.join(", ");
}

/** What a location holds, as tiles: directly in it, or in everything inside it. */
export function LocationInside({ location, inside, selection }: LocationInsideProps) {
  const [scope, setScope] = useState("here");
  const touch = useTouch();
  const everything = scope === "inside";
  const items = useLocationItems(location.id, everything);
  const shown = everything ? [] : inside;
  const deeper = location.item_count > location.direct_item_count;
  return (
    <Section
      title="Inside"
      count={items.data && insideWords(location, shown.length, items.data.length)}
      controls={
        <>
          {deeper && <SegmentedControl data={scopes} value={scope} onChange={setScope} />}
          {touch && selection.select && Boolean(items.data?.length) && (
            <Button variant="quiet" onClick={selection.start}>
              Select
            </Button>
          )}
        </>
      }
    >
      <PageState status={pageStatusOf(items)} onRetry={() => void items.refetch()}>
        {items.data && (
          <InsideTiles
            key={scope}
            location={location}
            locations={shown}
            items={items.data}
            select={selection.select}
          />
        )}
      </PageState>
    </Section>
  );
}
