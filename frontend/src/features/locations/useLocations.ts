import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query";
import { useUndo } from "@/features/history";
import { ApiError, api } from "@/lib/api/client";
import { showToast } from "@/lib/toast";
import type { components } from "@/types/api.generated";

export type Location = components["schemas"]["Location"];
type LocationTree = components["schemas"]["LocationTree"];
type NewLocation = components["schemas"]["NewLocation"];
type LocationCreated = components["schemas"]["LocationCreated"];

export const locationTreeKey = ["locations"] as const;

/** Every location in the home, read once and shared by the tree and each location's page. */
export function useLocationTree(enabled = true) {
  return useQuery({
    queryKey: locationTreeKey,
    enabled,
    queryFn: ({ signal }) => api.get<LocationTree>("/api/locations", signal),
    select: (tree) => tree.locations,
  });
}

/** The location with this identifier, once the tree is read. */
export function useKnownLocation(id: string | null): Location | undefined {
  return useLocationTree(id !== null).data?.find((location) => location.id === id);
}

async function readLocation(id: string, signal: AbortSignal): Promise<Location | null> {
  try {
    return await api.get<Location>(`/api/locations/${encodeURIComponent(id)}`, signal);
  } catch (error) {
    if (error instanceof ApiError && error.isNotFound) return null;
    throw error;
  }
}

/** One location read on its own, for a deleted one, which the tree leaves out; null if none. */
export function useLocation(id: string) {
  return useQuery({
    queryKey: [...locationTreeKey, id],
    queryFn: ({ signal }) => readLocation(id, signal),
  });
}

/** Reads every list again once a location's contents have moved, as deleting and merging do. */
export function useRefreshAfterHousekeeping(): () => Promise<unknown> {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [locationTreeKey, ["items"], ["search"], ["views"]].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
}

/** Reads the tree again, so its item counts follow a change made elsewhere. */
export function useRefreshLocationTree(): () => void {
  const queryClient = useQueryClient();
  return () => void queryClient.invalidateQueries({ queryKey: locationTreeKey });
}

const creatingKey = ["create-location"] as const;

/** Adds a location, with Undo; the tree shows it once the backend has it. */
export function useCreateLocation(): (location: NewLocation) => void {
  const queryClient = useQueryClient();
  const undo = useUndo();
  const { mutate } = useMutation({
    mutationKey: creatingKey,
    mutationFn: (location: NewLocation) => api.post<LocationCreated>("/api/locations", location),
    onSuccess: (created) => {
      showToast({
        message: `Added ${created.name}`,
        onUndo: () => undo(created.history_entry_id),
      });
      return queryClient.invalidateQueries({ queryKey: locationTreeKey });
    },
    onError: (error, location) =>
      showToast({ message: error.message, onRetry: () => mutate(location) }),
  });
  return (location) => mutate(location);
}

/** The names of locations on their way into this one, which the tree does not show yet. */
export function useNamesBeingAdded(parentId: string): string[] {
  const adding = useMutationState({
    filters: { mutationKey: creatingKey, status: "pending" },
    select: (creation) => creation.state.variables as NewLocation,
  });
  return adding.filter((location) => location.parent_id === parentId).map(({ name }) => name);
}
