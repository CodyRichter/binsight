// eslint-disable-next-line no-restricted-imports -- this times the labels that HoverLabel draws
import { Tooltip } from "@mantine/core";
import type { ReactNode } from "react";

/** Around icons side by side: once one is named, the next is as soon as it is pointed at. */
export function HoverLabelGroup({ children }: { children: ReactNode }) {
  return (
    <Tooltip.Group openDelay={300} closeDelay={100}>
      {children}
    </Tooltip.Group>
  );
}
