import { TextInput } from "@mantine/core";
import { useState } from "react";
import { InPlaceForm } from "@/components/InPlaceForm";
import { useConnectPrinter } from "./useLabelPrinting";

interface LabelPrinterFormProps {
  /** The word on the button that opened it. */
  label: string;
  saved?: string;
  onClose: () => void;
}

/** Where labelqueue is, saved only once it has answered there. */
export function LabelPrinterForm({ label, saved = "", onClose }: LabelPrinterFormProps) {
  const connect = useConnectPrinter();
  const [address, setAddress] = useState(saved);
  const send = () => {
    if (connect.isPending) return;
    connect.mutate(address, { onSuccess: onClose });
  };
  return (
    <InPlaceForm
      label={label}
      submit={connect.isPending ? "Connecting" : "Connect"}
      onSubmit={send}
      onCancel={onClose}
    >
      <TextInput
        label="labelqueue address"
        placeholder="http://192.168.1.20:8000"
        inputMode="url"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        autoFocus
        value={address}
        onChange={(event) => {
          setAddress(event.currentTarget.value);
          connect.reset();
        }}
        error={connect.error?.message}
      />
    </InPlaceForm>
  );
}
