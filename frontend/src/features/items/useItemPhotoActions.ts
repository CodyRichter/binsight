import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { PhotoActions } from "@/components/PhotoMenu";
import { useUndo } from "@/features/history";
import { api } from "@/lib/api/client";
import { showToast } from "@/lib/toast";
import type { components } from "@/types/api.generated";
import {
  attachmentsKey,
  upload,
  useRefresh,
  useRemoveAttachment,
  type Attachment,
  type AttachmentPage,
} from "./useItemAttachments";
import type { Item } from "./useItems";

type Replaced = components["schemas"]["PhotoReplaced"];
type MainPhotoSet = components["schemas"]["MainPhotoSet"];

interface Replacement {
  old: Attachment;
  photo: File;
}

function useReplacePhoto(item: Item, onReplaced?: (photo: Attachment) => void) {
  const queryClient = useQueryClient();
  const undo = useUndo();
  const refresh = useRefresh(item);
  const { mutate } = useMutation({
    mutationFn: ({ old, photo }: Replacement) =>
      api.post<Replaced>(`/api/items/${item.id}/photos/${old.id}/replace`, upload("photo", photo)),
    onSuccess: (replaced, { old }) => {
      queryClient.setQueryData<AttachmentPage>(
        attachmentsKey(item.id),
        (page) =>
          page && {
            ...page,
            items: page.items.map((each) => (each.id === old.id ? replaced : each)),
          },
      );
      onReplaced?.(replaced);
      showToast({
        message: "Replaced the photo",
        onUndo: () => undo(replaced.history_entry_id),
      });
    },
    onError: (error, replacement) =>
      showToast({ message: error.message, onRetry: () => mutate(replacement) }),
    onSettled: refresh,
  });
  return mutate;
}

function useMainPhoto(item: Item) {
  const undo = useUndo();
  const refresh = useRefresh(item);
  const { mutate } = useMutation({
    mutationFn: (photo: Attachment) =>
      api.post<MainPhotoSet>(`/api/items/${item.id}/photos/${photo.id}/make-main`),
    onSuccess: (set) =>
      showToast({ message: "Changed the main photo", onUndo: () => undo(set.history_entry_id) }),
    onError: (error, photo) => showToast({ message: error.message, onRetry: () => mutate(photo) }),
    onSettled: refresh,
  });
  return mutate;
}

/** What may be done to one of an item's photos; only one that is not its main one can become it. */
export function useItemPhotoActions(
  item: Item,
  onReplaced?: (photo: Attachment) => void,
): (photo: Attachment, main: boolean) => PhotoActions {
  const replace = useReplacePhoto(item, onReplaced);
  const makeMain = useMainPhoto(item);
  const remove = useRemoveAttachment(item);
  return (old, main) => ({
    onReplace: (photo) => replace({ old, photo }),
    onUseAsMain: main ? undefined : () => makeMain(old),
    onRemove: () => remove(old),
  });
}
