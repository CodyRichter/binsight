import { Stack } from "@mantine/core";
import type { ReactNode } from "react";
import { EditableText } from "@/components/EditableText";
import { Fact } from "@/components/Fact";
import { Facts } from "@/components/Facts";
import { Section } from "@/components/Section";
import { TagList } from "@/components/TagList";
import { detailFields, inReadingOrder, isLong, shownValue, typedValue } from "./detailFields";
import type { Item } from "./useItems";

/** An item's details for someone who may not change them: only those filled in, as text. */
export function ItemShownDetails({ item, before }: { item: Item; before?: ReactNode }) {
  const [notes, ...others] = detailFields;
  const filled = others.filter((detail) => typedValue(item, detail) !== "");
  if (!before && !item.notes && item.tags.length === 0 && filled.length === 0) return null;
  return (
    <Section title="Details">
      <Stack gap="lg">
        {before}
        {item.notes && <EditableText value={item.notes} label={notes?.name ?? ""} />}
        {filled.length > 0 && (
          <Facts>
            {inReadingOrder(item, filled).map((detail) => (
              <Fact key={detail.field} name={detail.name} wide={isLong(item, detail)}>
                {shownValue(item, detail) ?? typedValue(item, detail)}
              </Fact>
            ))}
          </Facts>
        )}
        {item.tags.length > 0 && (
          <TagList tags={item.tags} tagHref={(tag) => `/search?q=${encodeURIComponent(tag)}`} />
        )}
      </Stack>
    </Section>
  );
}
