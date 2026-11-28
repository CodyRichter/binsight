import { useState } from "react";
import { ChosenValue } from "@/components/ChosenValue";
import { ListSection } from "@/components/ListSection";
import { TagList } from "@/components/TagList";
import { ValueRow } from "@/components/ValueRow";
import { CategorySheet } from "./CategorySheet";
import { AddDetail, DetailRow } from "./DetailRows";
import { TagSheet } from "./TagSheet";
import { useDetailChange } from "./useDetailChange";
import { useShownDetails } from "./useShownDetails";
import type { Item } from "./useItems";

/** An item's category, tags and details, each changed where it is shown. */
export function ItemDetails({ item }: { item: Item }) {
  const change = useDetailChange(item);
  const [picking, setPicking] = useState<"category" | "tag">();
  const details = useShownDetails(item);
  const setCategory = (category: string | null) =>
    change({ category }, category ? `Category set to ${category}` : "Removed category");
  const addTag = (tag: string) => change({ tags: [...item.tags, tag].sort() }, `Tagged ${tag}`);
  const removeTag = (tag: string) =>
    change({ tags: item.tags.filter((each) => each !== tag) }, `Removed tag ${tag}`);
  return (
    <>
      <ListSection
        title="Details"
        footer={
          details.empty.length > 0 && <AddDetail empty={details.empty} onPick={details.add} />
        }
      >
        <ValueRow beside name="Category">
          <ChosenValue
            value={item.category}
            label="Category"
            invitation="Add a category"
            onChoose={() => setPicking("category")}
          />
        </ValueRow>
        <ValueRow beside name="Tags">
          <TagList
            tags={item.tags}
            tagHref={(tag) => `/search?q=${encodeURIComponent(tag)}`}
            onRemoveTag={removeTag}
            onAddTag={() => setPicking("tag")}
          />
        </ValueRow>
        <DetailRow item={item} detail={details.notes} invitation="Add notes" />
        {details.shown.map((detail) => (
          <DetailRow
            key={detail.field}
            item={item}
            detail={detail}
            invitation="Add"
            added={detail.field === details.added}
            onLeftEmpty={(hadValue) => details.leftEmpty(detail, hadValue)}
          />
        ))}
      </ListSection>
      <CategorySheet
        opened={picking === "category"}
        current={item.category}
        onPick={setCategory}
        onClose={() => setPicking(undefined)}
      />
      <TagSheet
        opened={picking === "tag"}
        current={item.tags}
        onAdd={addTag}
        onClose={() => setPicking(undefined)}
      />
    </>
  );
}
