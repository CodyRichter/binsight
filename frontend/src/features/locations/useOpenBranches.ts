import { useCallback, useState } from "react";

export interface OpenBranches {
  open: Set<string>;
  /** The branch last opened or closed by hand, which moves as it does; the page's own open at once. */
  toggled?: string;
  toggle: (id: string) => void;
  /** Opens every one of these branches, leaving the others as they are. */
  openAll: (ids: string[]) => void;
}

/** Which locations in a tree are expanded to show what is inside them. */
export function useOpenBranches(openAtFirst: string[] = []): OpenBranches {
  const [branches, setBranches] = useState<{ open: Set<string>; toggled?: string }>({
    open: new Set(openAtFirst),
  });
  const toggle = (id: string) =>
    setBranches(({ open }) => {
      const next = new Set(open);
      if (!next.delete(id)) next.add(id);
      return { open: next, toggled: id };
    });
  const openAll = useCallback(
    (ids: string[]) =>
      setBranches((current) =>
        ids.every((id) => current.open.has(id))
          ? current
          : { open: new Set([...current.open, ...ids]) },
      ),
    [],
  );
  return { ...branches, toggle, openAll };
}
