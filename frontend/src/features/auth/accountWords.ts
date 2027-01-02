import { personName } from "@/components/personName";
import type { Account } from "./useAccounts";

/** Why an account can't sign in, when it can't. */
export const stateWords: Record<Account["state"], string | undefined> = {
  active: undefined,
  invited: "Invited",
  invite_expired: "Invite expired",
  disabled: "Disabled",
};

/** The username, where a name hides it. */
export function hiddenUsername(person: Pick<Account, "username" | "name">): string | undefined {
  return personName(person) === person.username ? undefined : person.username;
}
