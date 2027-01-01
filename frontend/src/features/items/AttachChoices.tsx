import { Button } from "@mantine/core";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { AttachmentPicker } from "./AttachmentPicker";
import type { NewAttachment } from "./useItemAttachments";
import { WebLinkQuestion } from "./WebLinkQuestion";

interface AttachChoicesProps {
  onAttach: (attachment: NewAttachment) => void;
}

/** What to attach: a photo from the camera, a file, or a web link. */
export function AttachChoices({ onAttach }: AttachChoicesProps) {
  const [linking, setLinking] = useState(false);
  return (
    <ButtonRow slim>
      <AttachmentPicker kind="photo" onAttach={onAttach}>
        {(choose) => <Button onClick={choose}>Photo</Button>}
      </AttachmentPicker>
      <AttachmentPicker kind="file" onAttach={onAttach}>
        {(choose) => <Button onClick={choose}>File</Button>}
      </AttachmentPicker>
      <WebLinkQuestion
        target={<Button onClick={() => setLinking(true)}>Web link</Button>}
        opened={linking}
        onAttach={(link) => onAttach({ kind: "link", link })}
        onClose={() => setLinking(false)}
      />
    </ButtonRow>
  );
}
