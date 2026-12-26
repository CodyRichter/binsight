import { Button, Stack, Text, Textarea } from "@mantine/core";
import { useState } from "react";
import { ButtonRow } from "./ButtonRow";

interface ShownOnceProps {
  label: string;
  value: string;
  /** What can't be undone about it: that it is not shown again. */
  note: string;
  /** The value is a link, which a phone can hand to a chat app. */
  link?: boolean;
  onDone: () => void;
}

/** Hands a link to the device's own share panel. */
function share(url: string): void {
  void navigator.share({ url }).catch((error: unknown) => {
    // Closing the panel without choosing is not a failure.
    if (!(error instanceof DOMException && error.name === "AbortError")) throw error;
  });
}

/** A value that can't be read again, to copy or share now. */
export function ShownOnce({ label, value, note, link, onDone }: ShownOnceProps) {
  const [copied, setCopied] = useState(false);
  // Both exist only on HTTPS or localhost; elsewhere the value is selected by hand.
  const clipboard = "clipboard" in navigator ? navigator.clipboard : null;
  const canShare = link && "share" in navigator;
  return (
    <Stack gap="lg">
      <Textarea label={label} readOnly autosize value={value} />
      <Text size="sm" c="dimmed">
        {note}
      </Text>
      <ButtonRow>
        {clipboard && (
          <Button
            variant="strong"
            autoFocus
            onClick={() => void clipboard.writeText(value).then(() => setCopied(true))}
          >
            {copied ? "Copied" : "Copy"}
          </Button>
        )}
        {canShare && <Button onClick={() => share(value)}>Share</Button>}
        <Button variant={canShare ? "quiet" : "default"} autoFocus={!clipboard} onClick={onDone}>
          Done
        </Button>
      </ButtonRow>
    </Stack>
  );
}
