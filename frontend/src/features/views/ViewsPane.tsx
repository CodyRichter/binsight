import { IconCategory } from "@tabler/icons-react";
import { ListSection } from "@/components/ListSection";
import { PaneHeader } from "@/components/PaneHeader";
import { ViewRow } from "@/components/ViewRow";
import { useCategories } from "@/features/items";
import { useViews } from "./useViews";
import { categoryAddress, viewAddress } from "./viewAddress";
import { viewIcons } from "./viewWords";

/** Every view, then every category, beside the list of the one showing. */
export function ViewsPane({ current }: { current?: string }) {
  const views = useViews(true).data ?? [];
  const categories = useCategories(true, true).data?.items ?? [];
  const row = (to: string) => ({ to, current: to === current });
  return (
    <>
      <PaneHeader title="Views" />
      <ListSection bare>
        {views.map(({ view, title, count }) => (
          <ViewRow
            key={view}
            {...row(viewAddress(view))}
            name={title}
            icon={viewIcons[view]}
            count={count}
            waiting={view === "needs-details"}
          />
        ))}
      </ListSection>
      {categories.length > 0 && <PaneHeader title="Categories" />}
      <ListSection bare>
        {categories.map(({ name, item_count }) => (
          <ViewRow
            key={name}
            {...row(categoryAddress(name))}
            name={name}
            icon={IconCategory}
            count={item_count}
          />
        ))}
      </ListSection>
    </>
  );
}
