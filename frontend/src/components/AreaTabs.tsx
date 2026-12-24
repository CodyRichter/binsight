import { Tabs } from "@mantine/core";
import classes from "./AreaTabs.module.css";

export type Area = "inside" | "details";

interface AreaTabsProps {
  /** Ties each tab to its panel, named `{id}-panel-{area}`. */
  id: string;
  shown: Area;
  onShow: (area: Area) => void;
  /** How many things are inside, once that is known. */
  count?: number;
  /** Whether there is anything to show under Details. */
  detailed: boolean;
}

/** Where a location's two areas do not fit side by side, which of them shows. */
export function AreaTabs({ id, shown, onShow, count, detailed }: AreaTabsProps) {
  return (
    <Tabs id={id} value={shown} onChange={(area) => onShow(area as Area)}>
      <Tabs.List>
        <Tabs.Tab value="inside">
          Inside {Boolean(count) && <span className={classes.count}>{count}</span>}
        </Tabs.Tab>
        {detailed && <Tabs.Tab value="details">Details</Tabs.Tab>}
      </Tabs.List>
    </Tabs>
  );
}
