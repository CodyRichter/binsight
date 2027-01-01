// eslint-disable-next-line no-restricted-imports -- this is the one component that draws an ActionIcon
import { ActionIcon, type ActionIconProps } from "@mantine/core";
import type { ComponentProps } from "react";
import { HoverLabel } from "./HoverLabel";

interface IconButtonProps
  extends ActionIconProps, Omit<ComponentProps<"button">, keyof ActionIconProps | "aria-label"> {
  /** What a screen reader calls it. */
  label: string;
  /** In place of the label when pointed at, where what it acts on is in sight: "Take out". */
  hoverLabel?: string;
  hoverSide?: "left";
}

/** An icon that stands alone as a button, named while it is pointed at. */
export function IconButton({ label, hoverLabel, hoverSide, ...button }: IconButtonProps) {
  return (
    <HoverLabel
      label={hoverLabel ?? label}
      position={hoverSide}
      // An open menu is in the label's way, and its rows say more.
      disabled={button["aria-expanded"] === true}
    >
      <ActionIcon aria-label={label} {...button} />
    </HoverLabel>
  );
}
