import { createContext, useContext, useLayoutEffect, type ReactNode } from "react";
import type { Destination } from "./navigation";

/** What a page tells the frame that holds it. */
export interface FramePage {
  current?: Destination | null;
  destination?: boolean;
  parent?: string;
  /** The address of the view, category or part of Settings showing, lit in its pane. */
  currentView?: string;
  /** The location whose page this is, so Add starts there. */
  addTo?: string;
  /** The location lit in the location pane, or null for none; without it there is no pane. */
  paneLocation?: string | null;
  /** The item whose page this is, lit in the location pane among its location's items. */
  paneItem?: string;
  /** Shown in the bottom bar's place while rows are selected. */
  selectionBar?: ReactNode;
}

export const FramePageContext = createContext<(page: FramePage) => void>(() => undefined);

/** Tells the frame about the page showing, before either is painted. */
export function useFramePage(page: FramePage) {
  const tellFrame = useContext(FramePageContext);
  const { current, destination, parent, currentView } = page;
  const { addTo, paneLocation, paneItem, selectionBar } = page;
  useLayoutEffect(() => {
    tellFrame({
      current,
      destination,
      parent,
      currentView,
      addTo,
      paneLocation,
      paneItem,
      selectionBar,
    });
  }, [
    tellFrame,
    current,
    destination,
    parent,
    currentView,
    addTo,
    paneLocation,
    paneItem,
    selectionBar,
  ]);
  useLayoutEffect(() => () => tellFrame({}), [tellFrame]);
}
