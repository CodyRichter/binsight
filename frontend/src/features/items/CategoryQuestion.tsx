import { IconSearch } from "@tabler/icons-react";
import { useState, type FormEvent, type ReactElement } from "react";
import { NamePicker } from "@/components/NamePicker";
import { NameRow } from "@/components/NameRow";
import { PickerField } from "@/components/PickerField";
import { Question } from "@/components/Question";
import { recentCategories, recentFirst, rememberCategory } from "./recentCategories";
import { useCategories } from "./useNames";

interface CategoryQuestionProps {
  /** The button that asks; without one it opens in a sheet. */
  target?: ReactElement;
  opened: boolean;
  /** The category items have now; undefined for several items, which may differ. */
  current: string | null | undefined;
  onPick: (category: string | null) => void;
  onClose: () => void;
}

/** Picking an item's category: a recent one, one already in use, a new one by name, or none. */
export function CategoryQuestion(props: CategoryQuestionProps) {
  const { target, opened, current, onPick, onClose } = props;
  const [query, setQuery] = useState("");
  const categories = recentFirst(
    useCategories(opened).data?.items ?? [],
    opened ? recentCategories() : [],
  );
  const typed = query.trim();
  const shown = categories.filter(
    (category) =>
      category.name !== current && category.name.toLowerCase().includes(typed.toLowerCase()),
  );
  const exact = categories.some((category) => category.name.toLowerCase() === typed.toLowerCase());
  const pick = (category: string | null) => {
    setQuery("");
    onClose();
    if (category) rememberCategory(category);
    if (category !== current) onPick(category);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (typed)
      pick(
        categories.find((each) => each.name.toLowerCase() === typed.toLowerCase())?.name ?? typed,
      );
  };
  return (
    <NamePicker query={query} opened={opened}>
      <Question
        target={target}
        opened={opened}
        title="Category"
        onClose={() => {
          setQuery("");
          onClose();
        }}
        onSubmit={submit}
        other={current === null ? undefined : { word: "No category", onPick: () => pick(null) }}
        rows={[
          typed && !exact && (
            <NameRow key="make" name={`Make "${typed}"`} onPick={() => pick(typed)} />
          ),
          ...shown.map((category) => (
            <NameRow
              key={category.name}
              name={category.name}
              itemCount={category.item_count}
              onPick={() => pick(category.name)}
            />
          )),
        ]}
      >
        <PickerField
          aria-label="Category"
          placeholder="Search or make a category"
          data-autofocus
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          leftSection={<IconSearch aria-hidden size={20} />}
        />
      </Question>
    </NamePicker>
  );
}
