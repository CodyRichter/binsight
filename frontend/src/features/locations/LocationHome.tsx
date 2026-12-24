import { LivesInLine } from "@/components/LivesInLine";
import type { Location } from "./useLocations";

/** The location this one is inside, and this one's code. */
export function LocationHome({ location }: { location: Location }) {
  const [, parent, ...around] = [...location.path].reverse();
  const place = parent && {
    title: location.deleted_at ? "Lived in" : "Lives in",
    name: parent.name,
    to: `/locations/${parent.id}`,
    above: around.map((step) => step.name),
  };
  return <LivesInLine place={place} code={location.id} />;
}
