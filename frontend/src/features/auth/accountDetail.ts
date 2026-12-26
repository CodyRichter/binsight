import { wordsOf } from "./roles";
import type { Account } from "./useAccounts";

const stateWords: Record<Account["state"], string | null> = {
  active: null,
  invited: "Invited",
  invite_expired: "Invite expired",
  disabled: "Disabled",
};

/** An account's role and, when it can't sign in, why: "Edit · Invited". */
export function accountDetail({ role, state }: Pick<Account, "role" | "state">): string {
  return [wordsOf(role).word, stateWords[state]].filter(Boolean).join(" · ");
}
