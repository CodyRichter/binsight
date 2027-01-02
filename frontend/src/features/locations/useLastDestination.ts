import { recentDestinations } from "./recentDestinations";
import { useLocationTree, type Location } from "./useLocations";

/** The location something was last moved to on this device, leaving out those since deleted. */
export function useLastDestination(): Location | undefined {
  const locations = useLocationTree().data ?? [];
  return recentDestinations()
    .map((id) => locations.find((location) => location.id === id))
    .find((location) => location !== undefined);
}
