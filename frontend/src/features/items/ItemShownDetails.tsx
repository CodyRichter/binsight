import { Stack } from "@mantine/core";
import { Section } from "@/components/Section";
import { detailFields, readValue } from "./detailFields";
import { ItemShownFacts } from "./ItemShownFacts";
import type { Item } from "./useItems";

/** An item's details for someone who may not change them: only those filled in, as text. */
export function ItemShownDetails({ item }: { item: Item }) {
  const known = item.tags.length > 0 || detailFields.some((detail) => readValue(item, detail));
  if (!known) return null;
  return (
    <Section title="Details">
      <Stack gap="lg">
        <ItemShownFacts item={item} />
      </Stack>
    </Section>
  );
}
