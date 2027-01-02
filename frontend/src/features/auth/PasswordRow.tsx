import { Button } from "@mantine/core";
import { useState } from "react";
import { FieldRow } from "@/components/FieldRow";
import { useWiderThan } from "@/components/frameWidths";
import { Sheet } from "@/components/Sheet";
import { ChangePasswordForm } from "./ChangePasswordForm";

/** One's own password, never shown, and changing it: in its row, or in a sheet on a phone. */
export function PasswordRow() {
  const wide = useWiderThan("md");
  const [changing, setChanging] = useState(false);
  const row = { name: "Password", value: "••••••••" };
  const open = () => setChanging(true);
  const close = () => setChanging(false);
  if (wide) {
    return (
      <FieldRow
        {...row}
        button={
          <Button aria-label="Change password" onClick={open}>
            Change
          </Button>
        }
        form={changing && <ChangePasswordForm inPlace onDone={close} />}
      />
    );
  }
  return (
    <>
      <FieldRow {...row} onOpen={open} />
      <Sheet opened={changing} title="Change password" onClose={close}>
        <ChangePasswordForm onDone={close} />
      </Sheet>
    </>
  );
}
