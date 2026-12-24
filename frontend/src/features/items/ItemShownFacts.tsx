import { EditableText } from "@/components/EditableText";
import { Fact } from "@/components/Fact";
import { Facts } from "@/components/Facts";
import { TagList } from "@/components/TagList";
import { briefValue, detailFields, inReadingOrder, isLong, readValue } from "./detailFields";
import type { Item } from "./useItems";

interface ItemShownFactsProps {
  item: Item;
  /** One detail to a line, for a narrow column. */
  rows?: boolean;
}

/** An item's filled-in details as text, for someone who may not change them. */
export function ItemShownFacts({ item, rows }: ItemShownFactsProps) {
  const [notes, ...others] = detailFields;
  const filled = others.filter((detail) => readValue(item, detail) !== "");
  return (
    <>
      {item.notes && <EditableText value={item.notes} label={notes?.name ?? ""} />}
      {filled.length > 0 && (
        <Facts rows={rows}>
          {(rows ? filled : inReadingOrder(item, filled)).map((detail) => (
            <Fact key={detail.field} name={detail.name} wide={isLong(item, detail)}>
              {rows ? briefValue(item, detail) : readValue(item, detail)}
            </Fact>
          ))}
        </Facts>
      )}
      {item.tags.length > 0 && (
        <TagList tags={item.tags} tagHref={(tag) => `/search?q=${encodeURIComponent(tag)}`} />
      )}
    </>
  );
}
