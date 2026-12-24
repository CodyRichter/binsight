import { LivesInLine } from "@/components/LivesInLine";
import type { Location } from "./useLocations";

/** The location this one is inside. */
export function LocationHome({ location }: { location: Location }) {
  const [, parent, ...around] = [...location.path].reverse();
  if (!parent) return null;
  return (
    <LivesInLine
      title={location.deleted_at ? "Lived in" : "Lives in"}
      name={parent.name}
      to={`/locations/${parent.id}`}
      above={around.map((step) => step.name)}
    />
  );
}
