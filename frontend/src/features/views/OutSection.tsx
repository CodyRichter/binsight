import { Button } from "@mantine/core";
import { Link } from "react-router";
import { ButtonRow } from "@/components/ButtonRow";
import { OutStrip } from "@/components/OutStrip";
import { OutItem } from "@/features/items";
import { useViewRows, useViews } from "./useViews";

const shownAtHome = 3;

/** The home page's items that are out, longest out first; nothing while everything is home. */
export function OutSection() {
  const rows = useViewRows("out").data?.pages[0].items ?? [];
  const count = useViews().data?.find((each) => each.view === "out")?.count ?? 0;
  if (rows.length === 0) return null;
  return (
    <OutStrip
      rest={
        count > shownAtHome && (
          <ButtonRow quiet>
            <Button variant="quiet" component={Link} to="/views/out">
              Show all {count} out
            </Button>
          </ButtonRow>
        )
      }
    >
      {rows.slice(0, shownAtHome).map((item) => (
        <OutItem key={item.id} item={item} />
      ))}
    </OutStrip>
  );
}
