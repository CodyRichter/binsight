import { Button } from "@mantine/core";
import type { ReactNode } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { Fact } from "@/components/Fact";
import { Facts } from "@/components/Facts";
import { TagList } from "@/components/TagList";
import { inReadingOrder, isLong, type DetailField } from "./detailFields";
import { DetailValue } from "./DetailValue";
import { ItemTagAdder } from "./ItemTagAdder";
import { useDetailChange } from "./useDetailChange";
import type { Item } from "./useItems";
import type { useShownDetails } from "./useShownDetails";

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
        <ButtonRow slim>
          <ItemTagAdder
            item={item}
            button={(ask) => (
              <Button variant="quiet" onClick={ask}>
                Add tag
              </Button>
            )}
          />
        </ButtonRow>
      }
    />
  );
}

interface ItemFactsProps {
  item: Item;
  details: ReturnType<typeof useShownDetails>;
  /** One detail to a line, for a narrow column. */
  rows?: boolean;
}

/** An item's notes, details and tags, each changed where it stands. */
export function ItemFacts({ item, details, rows }: ItemFactsProps) {
  const value = (detail: DetailField): ReactNode => (
    <DetailValue
      key={detail.field}
      item={item}
      detail={detail}
      brief={rows}
      added={detail.field === details.added}
      onLeftEmpty={(hadValue) => details.leftEmpty(detail, hadValue)}
    />
  );
  const notes = details.shown.find((detail) => detail.field === "notes");
  const facts = details.shown.filter((detail) => detail !== notes);
  return (
    <>
      {notes && value(notes)}
      {facts.length > 0 && (
        <Facts rows={rows}>
          {(rows ? facts : inReadingOrder(item, facts)).map((detail) => (
            <Fact key={detail.field} name={detail.name} wide={isLong(item, detail)}>
              {value(detail)}
            </Fact>
          ))}
        </Facts>
      )}
      {item.tags.length > 0 && <ItemTags item={item} />}
    </>
  );
}
