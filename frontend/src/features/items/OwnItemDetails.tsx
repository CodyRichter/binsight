import { Button, Stack } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState, type ReactNode } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { AddDetail } from "./AddDetail";
import { AttachChoices } from "./AttachChoices";
import { ItemFacts } from "./ItemFacts";
import { useAttach } from "./useItemAttachments";
import type { Item } from "./useItems";
import { useShownDetails } from "./useShownDetails";

interface OwnItemDetailsProps {
  item: Item;
  /** Its files, web links and other photos, under its details. */
  attachments: ReactNode;
  /** Adds the location's summary, offered with the details; left out once it has one. */
  onAddSummary?: () => void;
}

/** What is known of the item a location is, and one button for all that can be added. */
export function OwnItemDetails({ item, attachments, onAddSummary }: OwnItemDetailsProps) {
  const details = useShownDetails(item);
  const attach = useAttach(item);
  const [offering, setOffering] = useState(false);
  const picked = (add: () => void) => {
    setOffering(false);
    add();
  };
  return (
    <Stack gap="lg">
      <ItemFacts item={item} details={details} rows />
      {attachments}
      <ButtonRow quiet>
        <Button
          variant="quiet"
          leftSection={<IconPlus aria-hidden />}
          aria-expanded={offering}
          onClick={() => setOffering(!offering)}
        >
          Add detail
        </Button>
      </ButtonRow>
      {offering && (
        <>
          <AddDetail
            item={item}
            empty={details.empty}
            onPick={(detail) => picked(() => details.add(detail))}
            onAddSummary={onAddSummary && (() => picked(onAddSummary))}
          />
          <AttachChoices onAttach={attach} />
        </>
      )}
    </Stack>
  );
}
