import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAddByPhoto } from "./useAddByPhoto";
import { useRename } from "./useItemChange";
import { itemListsKey, useLocationItems, type Destination, type Item } from "./useItems";

interface UnnamedPhoto {
  photo: File;
  itemId: string;
  created: Promise<Item>;
}

/** Adds items by photo, and names the last one while it has no name. */
export function useUnnamedPhoto(home: Destination, onSettled: () => void) {
  const queryClient = useQueryClient();
  const items = useLocationItems(home.id, false).data ?? [];
  const addByPhoto = useAddByPhoto(home, onSettled);
  const rename = useRename();
  const [last, setLast] = useState<UnnamedPhoto>();
  // Not in the list once its add is undone or refused; Retry brings it back.
  const waiting = last && items.some((item) => item.id === last.itemId && item.name === null);

  function add(photo: File, name: string | null) {
    const { shownId, created } = addByPhoto(photo, name);
    setLast(name ? undefined : { photo, itemId: shownId, created });
    void created.then((item) =>
      setLast((now) => (now?.created === created ? { ...now, itemId: item.id } : now)),
    );
  }

  function giveName({ itemId, created }: UnnamedPhoto, name: string) {
    queryClient.setQueriesData<Item[]>({ queryKey: itemListsKey }, (listed) =>
      listed?.map((item) => (item.id === itemId ? { ...item, name } : item)),
    );
    setLast(undefined);
    // The photo may still be on its way, and only a created item can be renamed.
    void created.then((item) => rename.act(item, name));
  }

  return {
    add,
    unnamed: waiting
      ? {
          photo: last.photo,
          onName: (name: string) => giveName(last, name),
          onSkip: () => setLast(undefined),
        }
      : undefined,
  };
}
