import { Button } from "@mantine/core";
import { Link } from "react-router";
import { ListSection } from "@/components/ListSection";
import { timeAgo } from "@/components/timeAgo";
import { ItemListRow } from "@/features/items";
import { useViewRows, useViews } from "./useViews";

const shownAtHome = 5;

/** The home page's items that are out, longest out first; nothing while everything is home. */
export function OutSection() {
  const rows = useViewRows("out").data?.pages[0].items ?? [];
  const count = useViews().data?.find((each) => each.view === "out")?.count;
  if (rows.length === 0) return null;
  return (
    <ListSection
      title="Out"
      count={count}
      action={
        <Button variant="quiet" component={Link} to="/views/out">
          Show all
        </Button>
      }
    >
      {rows.slice(0, shownAtHome).map((item) => (
        <ItemListRow
          key={item.id}
          item={item}
          showPath
          since={item.out_at ? timeAgo(new Date(item.out_at)) : undefined}
        />
      ))}
    </ListSection>
  );
}
