import { wordsOf } from "./roles";
import type { Account } from "./useAccounts";

type Person = Pick<Account, "username" | "name">;

const stateWords: Record<Account["state"], string | null> = {
  active: null,
  invited: "Invited",
  invite_expired: "Invite expired",
  disabled: "Disabled",
};

/** What a person is called: their name, or their username until they have one. */
export function personName({ name, username }: Person): string {
  return name ?? username;
}

/** The username where the name hides it, the role and, when it can't sign in, why. */
export function accountDetail(
  account: Person & Pick<Account, "role"> & Partial<Pick<Account, "state">>,
): string {
  const { name, username, role, state } = account;
  return [name && username, wordsOf(role).word, state && stateWords[state]]
    .filter(Boolean)
    .join(" · ");
}
