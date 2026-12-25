import { Button } from "@mantine/core";
import { Section } from "@/components/Section";
import { Tree } from "./Tree";
import { ancestorIds } from "./treeRows";
import { useCurrentRowInView } from "./useCurrentRowInView";
import type { Location } from "./useLocations";
import { useOpenBranches } from "./useOpenBranches";

interface LocationPickerProps {
  locations: Location[];
  /** The location picked already, lit with the branches above it open; null for the inbox. */
  current: string | null;
  onPick: (id: string | null) => void;
}

/** Where to add to: any location in the tree, or the inbox. */
export function LocationPicker({ locations, current, onPick }: LocationPickerProps) {
  const branches = useOpenBranches(current ? ancestorIds(locations, current) : []);
  const tree = useCurrentRowInView(current);
  return (
    <Section
      title="Add to"
      controls={
        <Button variant="quiet" onClick={() => onPick(null)}>
          Inbox
        </Button>
      }
    >
      <div ref={tree}>
        <Tree
          locations={locations}
          current={current ?? undefined}
          branches={branches}
          onPick={(location) => onPick(location.id)}
        />
      </div>
    </Section>
  );
}
