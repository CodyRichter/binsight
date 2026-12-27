import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { ApiError, isNetworkFailure } from "./client";
import { authStatusKey, type AuthStatus } from "./useAuthStatus";

const networkRetries = 2;
const askAgainAfter = 5000;

function isSignedOut(error: unknown): boolean {
  return error instanceof ApiError && error.code === "not_signed_in";
}

/** Makes the one cache of server data the app reads and writes through. */
export function createQueryClient(): QueryClient {
  // A session that ended mid-use sends the page to the Gate, rather than showing an error.
  const noticeSignOut = (error: unknown) => {
    if (!isSignedOut(error)) return;
    client.setQueryData<AuthStatus>(authStatusKey, (known) => known && { ...known, account: null });
  };
  const client = new QueryClient({
    queryCache: new QueryCache({ onError: noticeSignOut }),
    mutationCache: new MutationCache({ onError: noticeSignOut }),
    defaultOptions: {
      // Always asks. By default nothing is sent while the device says it is offline, so a change
      // would neither be stored nor put back, and a page would load for ever.
      mutations: { networkMode: "always" },
      queries: {
        networkMode: "always",
        refetchOnReconnect: true,
        refetchInterval: ({ state }) => isNetworkFailure(state.error) && askAgainAfter,
        // The backend answered, so asking again gives the same answer.
        retry: (failureCount, error) => isNetworkFailure(error) && failureCount < networkRetries,
        throwOnError: (error) => !isNetworkFailure(error) && !isSignedOut(error),
      },
    },
  });
  return client;
}
