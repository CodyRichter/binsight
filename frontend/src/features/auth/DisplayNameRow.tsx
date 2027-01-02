import { Button } from "@mantine/core";
import { useState } from "react";
import { EditableText } from "@/components/EditableText";
import { FieldRow } from "@/components/FieldRow";
import { useWiderThan } from "@/components/frameWidths";
import { Sheet } from "@/components/Sheet";
import { showToast } from "@/lib/toast";
import type { OwnAccountDetails } from "./AccountLead";
import { ProfileForm } from "./ProfileForm";
import { ownProfile, useProfile } from "./useProfile";

const label = "Display name";

// Leaving the field is what saves it.
function leaveField() {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

/** What one is called in Binsight, and changing it: in its row, or in a sheet on a phone. */
export function DisplayNameRow({ account }: { account: OwnAccountDetails }) {
  const wide = useWiderThan("md");
  const { rename } = useProfile(ownProfile);
  const [editing, setEditing] = useState(false);
  const name = (rename.isPending ? rename.variables : account.name) || undefined;
  const open = () => setEditing(true);
  const close = () => setEditing(false);
  const save = (typed: string) =>
    rename.mutate(typed, {
      onError: (error) => showToast({ message: error.message, onRetry: () => save(typed) }),
    });
  if (!wide) {
    return (
      <>
        <FieldRow name={label} value={name} onOpen={open} />
        <Sheet opened={editing} title={label} onClose={close}>
          <ProfileForm nameOnly person={account} address={ownProfile} onDone={close} />
        </Sheet>
      </>
    );
  }
  const word = name ? "Edit" : "Add";
  return (
    <FieldRow
      name={label}
      value={name}
      field={
        editing && (
          <EditableText
            startEditing
            value={name ?? ""}
            label={label}
            onSave={save}
            onLeave={close}
          />
        )
      }
      button={
        editing ? (
          // Pressing it would leave the field first, and turn it back into Edit under the pointer.
          <Button onMouseDown={(event) => event.preventDefault()} onClick={leaveField}>
            Done
          </Button>
        ) : (
          <Button aria-label={`${word} display name`} onClick={open}>
            {word}
          </Button>
        )
      }
    />
  );
}
