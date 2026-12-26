import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { authStatusKey } from "@/lib/api/useAuthStatus";
import { showToast } from "@/lib/toast";
import { accountsKey } from "./useAccounts";

/** Where the signed-in account's own name and photo are changed. */
export const ownProfile = "/api/auth/account";

function photoForm(photo: File): FormData {
  const form = new FormData();
  form.append("photo", photo);
  return form;
}

/** Changes the name and photo of the account at an address: one's own, or anyone's for an admin. */
export function useProfile(address: string) {
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all(
      [authStatusKey, accountsKey].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    );
  const rename = useMutation({
    mutationFn: (name: string) => api.patch<unknown>(address, { name: name.trim() || null }),
    onSuccess: refresh,
  });
  const changePhoto = useMutation({
    mutationFn: (photo: File | null) =>
      photo
        ? api.post<PhotoSource>(`${address}/photo`, photoForm(photo))
        : api.delete<undefined>(`${address}/photo`),
    onSuccess: refresh,
    onError: (error, photo) =>
      showToast({ message: error.message, onRetry: () => changePhoto.mutate(photo) }),
  });
  return { rename, changePhoto };
}
