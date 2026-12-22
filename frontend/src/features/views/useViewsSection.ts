import { IconListDetails } from "@tabler/icons-react";
import type { NavSection } from "@/components/navigation";
import { useViews } from "./useViews";
import { viewIcons } from "./viewWords";

/** The side navigation's Views: the views with something in them. */
export function useViewsSection(currentView: string | undefined, onViews: boolean): NavSection {
  const views = useViews(true).data ?? [];
  return {
    id: "views",
    title: "Views",
    to: "/views",
    icon: IconListDetails,
    current: onViews && currentView === undefined,
    items: views
      .filter((view) => view.count > 0)
      .map(({ view, title, count }) => ({
        name: title,
        to: `/views/${view}`,
        count,
        icon: viewIcons[view],
        current: currentView === `/views/${view}`,
      })),
  };
}
