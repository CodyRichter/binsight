import { IconInbox } from "@tabler/icons-react";
import { useContext } from "react";
import { FrameAdditionsContext } from "@/components/frameAdditions";
import { LivesIn } from "@/components/LivesIn";
import { LocationIcon } from "@/components/LocationIcon";
import { isArchived } from "./newStatus";
import type { Item } from "./useItems";

function titleFor(item: Item): string {
  if (item.own_item_of) return "Is the location";
  if (isArchived(item)) return "Lived in";
  return item.status !== "in_place" && item.home_location_id ? "Goes back in" : "Lives in";
}

/** Where an item is kept: its home location, or the inbox until it has one. */
export function ItemHome({ item }: { item: Item }) {
  const { useKnownLocation } = useContext(FrameAdditionsContext);
  const location = useKnownLocation(item.home_location_id);
  const [home, ...around] = [...item.path].reverse();
  if (!home) {
    return (
      <LivesIn
        title={titleFor(item)}
        name="Inbox"
        to="/inbox"
        above={[]}
        icon={<IconInbox aria-hidden size={32} />}
      />
    );
  }
  return (
    <LivesIn
      title={titleFor(item)}
      name={home.name}
      to={`/locations/${home.id}`}
      above={around.map((step) => step.name)}
      photo={location?.picture ?? undefined}
      icon={<LocationIcon type={home.type} icon={location?.icon} size={32} />}
    />
  );
}
