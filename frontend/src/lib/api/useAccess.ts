import { useQuery } from "@tanstack/react-query";
import { authStatusQuery } from "./useAuthStatus";

/** Who is signed in, and what they may do: a viewer reads, an editor also sees private details. */
export function useAccess() {
  // The frame asks too, outside its error boundary, so a failure is left to the session check.
  const status = useQuery({ ...authStatusQuery, throwOnError: false });
  const account = status.data?.account ?? null;
  const role = account?.role;
  return {
    account,
    canEdit: role === "editor" || role === "admin",
    isAdmin: role === "admin",
  };
}
