import { useEffect, useRef } from "react";

/** Brings a tree's current row into view once for each thing it is current for, after its branch opens. */
export function useCurrentRowInView(current: string | null) {
  const tree = useRef<HTMLDivElement>(null);
  const shownFor = useRef<string | null>(null);
  useEffect(() => {
    if (shownFor.current === current) return;
    const row = tree.current?.querySelector("[aria-current]");
    if (!row) return;
    row.scrollIntoView({ block: "nearest" });
    shownFor.current = current;
  });
  return tree;
}
