import { Button, Stack } from "@mantine/core";
import { IconPaperclip, IconPlus } from "@tabler/icons-react";
import { useState, type ReactNode } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { Fact } from "@/components/Fact";
import { Facts } from "@/components/Facts";
import { Section } from "@/components/Section";
import { TagList } from "@/components/TagList";
import { AddDetail } from "./AddDetail";
import { AttachChoices } from "./AttachChoices";
import { inReadingOrder, isLong, type DetailField } from "./detailFields";
import { DetailValue } from "./DetailValue";
import { ItemTagAdder } from "./ItemTagAdder";
import { useDetailChange } from "./useDetailChange";
import { useAttach } from "./useItemAttachments";
import type { Item } from "./useItems";
import { useShownDetails } from "./useShownDetails";

function ItemTags({ item }: { item: Item }) {
  const change = useDetailChange(item);
  return (
    <TagList
      tags={item.tags}
      tagHref={(tag) => `/search?q=${encodeURIComponent(tag)}`}
      onRemoveTag={(tag) =>
        change({ tags: item.tags.filter((each) => each !== tag) }, `Removed tag ${tag}`)
      }
      adder={
        <ItemTagAdder
          item={item}
          button={(ask) => (
            <ButtonRow slim>
              <Button variant="quiet" onClick={ask}>
                Add tag
              </Button>
            </ButtonRow>
          )}
        />
      }
    />
  );
}

interface ItemDetailsProps {
  item: Item;
  /** Above the details, such as the summary of the location this item is. */
  before?: ReactNode;
  /** Beside "Add detail": what else can be added. */
  others?: ReactNode;
}

/** What is known of an item, each part changed where it stands, and what can be added. */
export function ItemDetails({ item, before, others }: ItemDetailsProps) {
  const details = useShownDetails(item);
  const attach = useAttach(item);
  const [offering, setOffering] = useState<"detail" | "attachment">();
  const offer = (what: typeof offering) => setOffering(offering === what ? undefined : what);
  const value = (detail: DetailField): ReactNode => (
    <DetailValue
      key={detail.field}
      item={item}
      detail={detail}
      added={detail.field === details.added}
      onLeftEmpty={(hadValue) => details.leftEmpty(detail, hadValue)}
    />
  );
  const notes = details.shown.find((detail) => detail.field === "notes");
  const facts = details.shown.filter((detail) => detail !== notes);
  return (
    <Section title="Details">
      <Stack gap="lg">
        {before}
        {notes && value(notes)}
        {facts.length > 0 && (
          <Facts>
            {inReadingOrder(item, facts).map((detail) => (
              <Fact key={detail.field} name={detail.name} wide={isLong(item, detail)}>
                {value(detail)}
              </Fact>
            ))}
          </Facts>
        )}
        {item.tags.length > 0 && <ItemTags item={item} />}
        <ButtonRow quiet>
          {others}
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
