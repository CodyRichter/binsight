import { ShownOnce } from "@/components/ShownOnce";
import type { PasswordLink } from "./useAccounts";

interface PasswordLinkShownProps {
  label: string;
  link: PasswordLink;
  onDone: () => void;
}

/** A password link to send to the account's owner, shown once, since its secret is not kept. */
export function PasswordLinkShown({ label, link, onDone }: PasswordLinkShownProps) {
  const until = new Date(link.expires_at).toLocaleDateString(undefined, { dateStyle: "medium" });
  return (
    <ShownOnce
      link
      label={label}
      value={link.address}
      note={`Works once, until ${until}. It is not shown again.`}
      onDone={onDone}
    />
  );
}
