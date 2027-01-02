import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { showToast } from "@/lib/toast";
import type { components } from "@/types/api.generated";

export type Device = components["schemas"]["Device"];
type Devices = components["schemas"]["Devices"];

/** What the list of devices is kept under, read again when a new password signs the others out. */
export const devicesKey = ["devices"] as const;
const devices = "/api/auth/devices";

/** Where the signed-in account is signed in, this device first. */
export function useDevices() {
  return useQuery({
    queryKey: devicesKey,
    queryFn: async ({ signal }) => (await api.get<Devices>(devices, signal)).devices,
  });
}

/** Signs the account out on one of its other devices. */
export function useSignOutDevice() {
  const queryClient = useQueryClient();
  const signOut = useMutation({
    mutationFn: (id: string) => api.post<undefined>(`${devices}/${id}/sign-out`),
    onError: (error, id) =>
      showToast({ message: error.message, onRetry: () => signOut.mutate(id) }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: devicesKey }),
  });
  return signOut;
}
