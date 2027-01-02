import { Button, type ButtonProps } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { Sheet } from "@/components/Sheet";
import { AddAgentForm } from "./AddAgentForm";

/** Opens the sheet that connects one more of one's own AI agents. */
export function AddAgentButton(props: Pick<ButtonProps, "variant" | "children">) {
  const [adding, setAdding] = useState(false);
  const close = () => setAdding(false);
  return (
    <>
      <Button {...props} leftSection={<IconPlus aria-hidden />} onClick={() => setAdding(true)} />
      <Sheet opened={adding} title="Add agent" onClose={close}>
        <AddAgentForm onDone={close} />
      </Sheet>
    </>
  );
}
