import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router";
import classes from "./ViewChips.module.css";

export interface ViewChip {
  name: string;
  count?: number;
  to: string;
  /** The one whose list is showing. */
  current: boolean;
}

interface ViewChipsProps {
  /** What they are, for a screen reader: "Views" or "Settings". */
  label: string;
  views: ViewChip[];
  /** After them: the chip that picks a category. */
  children?: ReactNode;
}

/** A pane's pages as one row of chips, where there is no room for the pane. */
export function ViewChips({ label, views, children }: ViewChipsProps) {
  const row = useRef<HTMLElement>(null);
  const shown = views.find((view) => view.current)?.to;
  const counted = views.filter((view) => view.count !== undefined).length;
  useEffect(() => {
    // The row scrolls sideways on a phone, and grows as its counts come in.
    const chosen = row.current?.querySelector("[aria-current], [data-checked]");
    chosen?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [shown, counted, views.length]);
  return (
    <nav ref={row} className={classes.chips} aria-label={label}>
      {views.map(({ name, count, to, current }) => (
        <Link
          key={to}
          className={classes.chip}
          to={to}
          replace
          data-empty={count === 0 || undefined}
          aria-current={current ? "page" : undefined}
        >
          {name}
          {count !== undefined && <span className={classes.count}>{count}</span>}
        </Link>
      ))}
      {children}
    </nav>
  );
}
