import { useMantineTheme } from "@mantine/core";
import { useLocalStorage, useMediaQuery } from "@mantine/hooks";
import { useEffect } from "react";
import { sizes } from "@/lib/theme/tokens";

export function useWiderThan(breakpoint: "md" | "lg"): boolean {
  const theme = useMantineTheme();
  return useMediaQuery(`(min-width: ${theme.breakpoints[breakpoint]})`, false, {
    getInitialValueInEffect: false,
  });
}

/** Whether this device keeps the side navigation collapsed to its icons, as it starts. */
export function useNavCollapsed() {
  return useLocalStorage({
    key: "binsight.nav-collapsed",
    defaultValue: true,
    getInitialValueInEffect: false,
  });
}

const paneWidths = {
  start: parseInt(sizes["pane-width"]),
  min: parseInt(sizes["pane-width-min"]),
  max: parseInt(sizes["pane-width-max"]),
};

/** How wide this device keeps the location pane, in pixels, and a way to change it. */
export function usePaneWidth() {
  const [stored, setStored] = useLocalStorage({
    key: "binsight.pane-width",
    defaultValue: paneWidths.start,
    getInitialValueInEffect: false,
  });
  const width = Math.min(paneWidths.max, Math.max(paneWidths.min, stored));
  // Set on the page's root, so toasts, drawn outside the frame, keep to the column beside it.
  useEffect(() => {
    document.documentElement.style.setProperty("--bs-pane-width", `${width}px`);
  }, [width]);
  const resize = (next: number) =>
    setStored(Math.round(Math.min(paneWidths.max, Math.max(paneWidths.min, next))));
  return { width, ...paneWidths, resize, reset: () => setStored(paneWidths.start) };
}

export function shellConfig(wide: boolean, hasFooter: boolean, navCollapsed: boolean) {
  const navWidth = sizes[navCollapsed ? "nav-width-rail" : "nav-width"];
  return {
    header: { height: `calc(${sizes["bar-height"]} + env(safe-area-inset-top))` },
    navbar: wide ? { width: navWidth, breakpoint: 0 } : undefined,
    footer: hasFooter
      ? { height: `calc(${sizes["nav-height"]} + env(safe-area-inset-bottom))` }
      : undefined,
  };
}
