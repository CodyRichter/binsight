import { useEffect, useRef } from "react";

function showCurrentRow(tree: HTMLElement): boolean {
  const row = tree.querySelector("[aria-current]");
  row?.scrollIntoView({ block: "nearest" });
  return row !== null;
}

/** Brings a tree's current row into view once for each thing it is current for, after its branch opens. */
export function useCurrentRowInView(current: string | null) {
  const tree = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const rows = tree.current;
    if (!rows || current === null || showCurrentRow(rows)) return;
    // The row comes with its branch, once what is in it has been read.
    const waiting = new MutationObserver(() => {
      if (showCurrentRow(rows)) waiting.disconnect();
    });
    waiting.observe(rows, { childList: true, subtree: true });
    return () => waiting.disconnect();
  }, [current]);
  return tree;
}
