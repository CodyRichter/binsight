import { LivesIn } from "@/components/LivesIn";
import { LocationIcon } from "@/components/LocationIcon";
import { useKnownLocation, type Location } from "./useLocations";

/** The location this one is inside. */
export function LocationHome({ location }: { location: Location }) {
  const [, parent, ...around] = [...location.path].reverse();
  const known = useKnownLocation(location.parent_id);
  if (!parent) return null;
  return (
    <LivesIn
      title={location.deleted_at ? "Lived in" : "Lives in"}
      name={parent.name}
      to={`/locations/${parent.id}`}
      above={around.map((step) => step.name)}
      photoUrl={known?.picture_url ?? undefined}
      icon={<LocationIcon type={parent.type} icon={known?.icon} size={32} />}
    />
  );
}
