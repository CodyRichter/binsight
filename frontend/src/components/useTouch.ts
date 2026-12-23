import { useMediaQuery } from "@mantine/hooks";

/** Whether the screen is used by finger, where nothing can be pointed at and typing covers half of it. */
export function useTouch(): boolean {
  return useMediaQuery("(pointer: coarse)", false, { getInitialValueInEffect: false });
}
