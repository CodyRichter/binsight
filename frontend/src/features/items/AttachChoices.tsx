import { Button } from "@mantine/core";
import { useRef, useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { AttachInput } from "./AttachInput";
import type { NewAttachment } from "./useItemAttachments";
import { WebLinkQuestion } from "./WebLinkQuestion";

interface AttachChoicesProps {
  onAttach: (attachment: NewAttachment) => void;
}

/** What to attach: a photo from the camera, a file, or a web link. */
export function AttachChoices({ onAttach }: AttachChoicesProps) {
  const photoInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [linking, setLinking] = useState(false);
  return (
    <ButtonRow slim>
      <Button onClick={() => photoInput.current?.click()}>Photo</Button>
      <Button onClick={() => fileInput.current?.click()}>File</Button>
      <WebLinkQuestion
        target={<Button onClick={() => setLinking(true)}>Web link</Button>}
        opened={linking}
        onAttach={(link) => onAttach({ kind: "link", link })}
        onClose={() => setLinking(false)}
      />
      <AttachInput kind="photo" inputRef={photoInput} onAttach={onAttach} />
      <AttachInput kind="file" inputRef={fileInput} onAttach={onAttach} />
    </ButtonRow>
  );
}
