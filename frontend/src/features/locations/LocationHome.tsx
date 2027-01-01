import { LivesInLine } from "@/components/LivesInLine";
import { LocationIcon } from "@/components/LocationIcon";
import { pathFromRoom, pathSegments } from "@/features/items";
import { useKnownLocation, type Location } from "./useLocations";

/** The locations this one is inside, from its room down; nothing for a room or a site. */
export function LocationHome({ location }: { location: Location }) {
  const around = pathFromRoom(location.path).slice(0, -1);
  const outermost = around.at(0);
  const outermostLocation = useKnownLocation(outermost?.id ?? null);
  if (!outermost) return null;
  return (
    <LivesInLine
      segments={pathSegments(around)}
      icon={<LocationIcon type={outermost.type} icon={outermostLocation?.icon} size={16} />}
    />
  );
}
