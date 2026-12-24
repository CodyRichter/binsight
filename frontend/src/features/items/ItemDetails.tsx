import { Button, Stack } from "@mantine/core";
import { IconPaperclip, IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { Section } from "@/components/Section";
import { AddDetail } from "./AddDetail";
import { AttachChoices } from "./AttachChoices";
import { ItemFacts } from "./ItemFacts";
import { useAttach } from "./useItemAttachments";
import type { Item } from "./useItems";
import { useShownDetails } from "./useShownDetails";

/** What is known of an item, each part changed where it stands, and what can be added. */
export function ItemDetails({ item }: { item: Item }) {
  const details = useShownDetails(item);
  const attach = useAttach(item);
  const [offering, setOffering] = useState<"detail" | "attachment">();
  const offer = (what: typeof offering) => setOffering(offering === what ? undefined : what);
  return (
    <Section title="Details">
      <Stack gap="lg">
        <ItemFacts item={item} details={details} />
        <ButtonRow quiet>
          <Button
            variant="quiet"
            leftSection={<IconPlus aria-hidden />}
            aria-expanded={offering === "detail"}
            onClick={() => offer("detail")}
          >
            Add detail
          </Button>
          <Button
            variant="quiet"
            leftSection={<IconPaperclip aria-hidden />}
            aria-expanded={offering === "attachment"}
            onClick={() => offer("attachment")}
          >
            Attach
          </Button>
        </ButtonRow>
        {offering === "detail" && (
          <AddDetail
            item={item}
            empty={details.empty}
            onPick={(detail) => {
              setOffering(undefined);
              details.add(detail);
            }}
          />
        )}
        {offering === "attachment" && <AttachChoices onAttach={attach} />}
      </Stack>
    </Section>
  );
}
