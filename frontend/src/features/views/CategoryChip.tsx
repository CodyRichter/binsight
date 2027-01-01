import { Chip } from "@mantine/core";
import { IconChevronDown, IconX } from "@tabler/icons-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useCategories } from "@/features/items";
import { FilterSheet } from "@/features/search";
import { categoryAddress } from "./viewAddress";

/** Picks a category to list, or goes back to the views from the one showing. */
export function CategoryChip({ category }: { category?: string }) {
  const navigate = useNavigate();
  const [picking, setPicking] = useState(false);
  const categories = useCategories(picking).data?.items ?? [];
  const open = (address: string) => void navigate(address, { replace: true });
  const Glyph = category ? IconX : IconChevronDown;
  return (
    <>
      <Chip
        checked={category !== undefined}
        onChange={() => (category ? open("/views") : setPicking(true))}
      >
        {category ?? "Category"}
        <Glyph aria-hidden size={16} />
      </Chip>
      <FilterSheet
        opened={picking}
        title="Category"
        choices={categories.map(({ name, item_count }) => ({
          value: name,
          name,
          itemCount: item_count,
        }))}
        onClose={() => setPicking(false)}
        onPick={(name) => open(categoryAddress(name))}
      />
    </>
  );
}
