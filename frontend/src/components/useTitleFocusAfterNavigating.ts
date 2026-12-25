import { useEffect } from "react";
import { useLocation } from "react-router";
import { searchPage } from "./navigation";

function focusTitle(): boolean {
  const title = document.querySelector<HTMLElement>("#content h1");
  title?.focus();
  return Boolean(title);
}

/** Whether someone is typing, which the search field, there on every page, is for only on its own. */
function isTyping(field: Element | null, pathname: string): boolean {
  if (!field?.matches("input, textarea")) return false;
  return pathname === searchPage || !field.closest("[data-search]");
}

/** After moving to another page, focus goes to its title, as a screen reader expects. */
export function useTitleFocusAfterNavigating() {
  const { key, pathname } = useLocation();
  useEffect(() => {
    const before = document.activeElement;
    if (key === "default" || isTyping(before, pathname) || focusTitle()) return;
    // A page still loading has no title yet, so focus goes to it once it appears, unless moved.
    const content = document.querySelector("#content");
    if (!content) return;
    const waiting = new MutationObserver(() => {
      const now = document.activeElement;
      const moved = now !== before && now !== document.body && now !== content;
      if (moved || focusTitle()) waiting.disconnect();
    });
    waiting.observe(content, { childList: true, subtree: true });
    return () => waiting.disconnect();
  }, [key, pathname]);
}
