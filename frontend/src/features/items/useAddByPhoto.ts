import { useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { api } from "@/lib/api/client";
import type { components } from "@/types/api.generated";
import { placeName } from "./placeName";
import { adding } from "./useAddItem";
import { addingKey, useOptimisticAdd } from "./useOptimisticAdd";
import type { Destination, Item } from "./useItems";

type ItemCreated = components["schemas"]["ItemCreated"];

interface SentPhoto {
  photo: File;
  shown: Item;
  onCreated: (item: Item) => void;
}

interface AddedByPhoto {
  /** What the item is called on screen until it is created. */
  shownId: string;
  /** Settles once the backend has the item, after a Retry if it was refused. */
  created: Promise<Item>;
}

function photoForm({ photo, shown }: SentPhoto): FormData {
  const form = new FormData();
  form.append("photo", photo);
  if (shown.name) form.append("name", shown.name);
  if (shown.home_location_id) form.append("home_location_id", shown.home_location_id);
  return form;
}

/** Adds an item by its photo, which shows at once, with a name or with none yet. */
export function useAddByPhoto(
  home: Destination | null,
  onSettled: () => void,
): (photo: File, name: string | null) => AddedByPhoto {
  const queryClient = useQueryClient();
  const previews = useRef<string[]>([]);
  const add = useOptimisticAdd({
    home,
    onSettled,
    send: (sent: SentPhoto) => api.post<ItemCreated>("/api/items/add-by-photo", photoForm(sent)),
    shown: ({ shown }) => [shown],
    createdIds: (created) => [created.id],
    told: (created) => `Added ${created.name ?? "a photo"} to ${placeName(home)}`,
    onCreated: (created, sent) => sent.onCreated(created),
    // A preview is let go once the list shows the stored photo, after the last add in flight.
    afterwards: () => {
      if (queryClient.isMutating({ mutationKey: addingKey }) > 0) return;
      previews.current.splice(0).forEach((preview) => URL.revokeObjectURL(preview));
    },
  });
  return (photo, name) => {
    const preview = URL.createObjectURL(photo);
    previews.current.push(preview);
    const shown = adding(name, home, preview);
    const created = new Promise<Item>((resolve) => add({ photo, shown, onCreated: resolve }));
    return { shownId: shown.id, created };
  };
}
