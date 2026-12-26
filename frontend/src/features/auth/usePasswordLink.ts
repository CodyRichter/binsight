import { useQuery } from "@tanstack/react-query";
import { ApiError, api, isNetworkFailure } from "@/lib/api/client";
import type { components } from "@/types/api.generated";
import { useSignedInWith } from "./useAuthActions";

export type PasswordLinkAccount = components["schemas"]["PasswordLinkAccount"];
type ChosenPassword = components["schemas"]["ChosenPassword"];

/** Whether an answer says that a link was used, expired or never made. */
export function isLinkOver(error: Error | null): boolean {
  return error instanceof ApiError && error.code === "password_link_not_found";
}

/** Whose password a link sets. Its secret is sent in the body, since addresses are logged. */
export function usePasswordLink(secret: string) {
  return useQuery({
    queryKey: ["password-link", secret],
    queryFn: ({ signal }) =>
      api.post<PasswordLinkAccount>("/api/auth/password-link/open", { secret }, signal),
    throwOnError: (error) => !isLinkOver(error) && !isNetworkFailure(error),
  });
}

/** Sets the password a link was made for, which also signs this device in. */
export function useUsePasswordLink() {
  return useSignedInWith<ChosenPassword>("/api/auth/password-link/use");
}
