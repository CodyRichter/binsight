import { hashKey, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { authStatusKey, type AuthStatus } from "@/lib/api/useAuthStatus";
import { showToast } from "@/lib/toast";

export interface SignInWords {
  username: string;
  password: string;
}

/** Sends something that signs this device in, and reads everything again as that account. */
export function useSignedInWith<Sent>(path: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sent: Sent) => api.post<AuthStatus>(path, sent),
    onSuccess: (status) => {
      // What was refused signed out, or read as someone else, is read again.
      queryClient.setQueryData(authStatusKey, status);
      const statusHash = hashKey(authStatusKey);
      void queryClient.invalidateQueries({ predicate: (query) => query.queryHash !== statusHash });
    },
  });
}

/** Signs this device in with an account's username and password. */
export function useSignIn() {
  return useSignedInWith<SignInWords>("/api/auth/sign-in");
}

/** Makes a new install's first account, an admin, which also signs this device in. */
export function useCreateFirstAdmin() {
  return useSignedInWith<SignInWords>("/api/auth/first-admin");
}

/** Signs this device out and forgets everything read while signed in. */
export function useSignOut(): () => void {
  const queryClient = useQueryClient();
  const signOut = useMutation({
    mutationFn: () => api.post<undefined>("/api/auth/sign-out"),
    onSuccess: () => {
      const status = hashKey(authStatusKey);
      queryClient.removeQueries({ predicate: (query) => query.queryHash !== status });
      queryClient.setQueryData<AuthStatus>(authStatusKey, { setup_needed: false, account: null });
    },
    onError: (error) =>
      showToast({ message: error.message, onRetry: () => signOut.mutate(undefined) }),
  });
  return () => {
    if (!signOut.isPending) signOut.mutate(undefined);
  };
}
