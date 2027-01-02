import { FieldRow } from "@/components/FieldRow";
import { PersonLead } from "@/components/PersonLead";
import { PersonPhoto } from "@/components/PersonPhoto";
import type { useAccess } from "@/lib/api/useAccess";
import { DisplayNameRow } from "./DisplayNameRow";
import { PasswordRow } from "./PasswordRow";
import { wordsOf } from "./roles";
import { ownProfile, useProfile } from "./useProfile";

export type OwnAccountDetails = NonNullable<ReturnType<typeof useAccess>["account"]>;

/** The signed-in person: their photo, names, password and role, each changed where it is shown. */
export function AccountLead({ account }: { account: OwnAccountDetails }) {
  const { changePhoto } = useProfile(ownProfile);
  return (
    <PersonLead
      photo={<PersonPhoto person={account} onPhoto={(photo) => changePhoto.mutate(photo)} />}
    >
      <DisplayNameRow account={account} />
      <FieldRow name="Username" value={account.username} />
      <PasswordRow />
      <FieldRow name="Role" value={wordsOf(account.role).word} />
    </PersonLead>
  );
}
