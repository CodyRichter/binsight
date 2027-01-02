import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { useAccess } from "@/lib/api/useAccess";
import type { components } from "@/types/api.generated";
import { mcpCredentialsKey } from "./useMcpCredentials";
import { devicesKey } from "./useDevices";

export type Account = components["schemas"]["Account"];
export type AccountChanges = components["schemas"]["AccountChanges"];
export type PasswordLink = components["schemas"]["PasswordLink"];
type InvitedAccount = components["schemas"]["InvitedAccount"];
type NewAccount = components["schemas"]["NewAccount"];
type AccountPage = components["schemas"]["Page_Account_"];

export const accountsKey = ["accounts"] as const;
export const accounts = "/api/auth/accounts";

// The design has no "more" control, so every page is read before the list shows.
async function everyAccount(signal: AbortSignal) {
  const found: Account[] = [];
  let cursor: string | null = null;
  do {
    const query = new URLSearchParams({ limit: "200" });
    if (cursor) query.set("cursor", cursor);
    const page: AccountPage = await api.get<AccountPage>(`${accounts}?${query}`, signal);
    found.push(...page.items);
    cursor = page.next_cursor;
  } while (cursor);
  return found;
}

const accountsQuery = {
  queryKey: accountsKey,
  queryFn: ({ signal }: { signal: AbortSignal }) => everyAccount(signal),
};

/** Every account, oldest first. */
export function useAccounts() {
  return useQuery(accountsQuery);
}

/** Every account but the one signed in, which has its own page. */
export function useOtherAccounts(fromFrame = false) {
  const { account: own } = useAccess();
  return useQuery({
    ...accountsQuery,
    // A failure in the frame must not take the page beside it away.
    ...(fromFrame && { throwOnError: false }),
    select: (every) => every.filter(({ id }) => id !== own?.id),
  });
}

function useRefreshAccounts() {
  const queryClient = useQueryClient();
  // Whether someone's credentials work follows from their account.
  return () =>
    Promise.all(
      [accountsKey, mcpCredentialsKey].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
}

/** Makes an account for someone, with the link they choose its password with. */
export function useCreateAccount() {
  const refresh = useRefreshAccounts();
  return useMutation({
    mutationFn: (account: NewAccount) => api.post<InvitedAccount>(accounts, account),
    onSuccess: () => void refresh(),
  });
}

/** Makes a link that sets an account's password once; any link it had stops working. */
export function useCreatePasswordLink() {
  const refresh = useRefreshAccounts();
  return useMutation({
    mutationFn: (id: string) => api.post<PasswordLink>(`${accounts}/${id}/password-link`),
    onSuccess: () => void refresh(),
  });
}

/** Changes an account's role, or disables or enables it. */
export function useUpdateAccount() {
  const refresh = useRefreshAccounts();
  return useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: AccountChanges }) =>
      api.patch<Account>(`${accounts}/${id}`, changes),
    // Pending until the list is read again, so a chosen role doesn't flicker back.
    onSuccess: refresh,
  });
}

/** Deletes an account and signs it out everywhere. */
export function useDeleteAccount() {
  const refresh = useRefreshAccounts();
  return useMutation({
    mutationFn: (id: string) => api.delete<undefined>(`${accounts}/${id}`),
    onSuccess: () => void refresh(),
  });
}

/** Sets a new password for the signed-in account, given its current one. */
export function useChangeOwnPassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (passwords: { current_password: string; new_password: string }) =>
      api.post<undefined>("/api/auth/password", passwords),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: devicesKey }),
  });
}
