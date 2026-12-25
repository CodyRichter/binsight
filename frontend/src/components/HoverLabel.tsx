// eslint-disable-next-line no-restricted-imports -- this is the one component that draws a Tooltip
import { Tooltip } from "@mantine/core";
import type { ReactElement } from "react";
import classes from "./HoverLabel.module.css";

interface HoverLabelProps {
  label: string;
  position: "left" | "right";
  children: ReactElement;
}

/** Names an icon that stands alone, or what a bare number counts, while it is pointed at. */
export function HoverLabel({ label, position, children }: HoverLabelProps) {
  return (
    <Tooltip
      label={label}
      position={position}
      offset={8}
      openDelay={300}
      events={{ hover: true, focus: true, touch: false }}
      transitionProps={{ transition: "fade", duration: 120 }}
      classNames={{ tooltip: classes.label }}
    >
      {children}
    </Tooltip>
  );
}
