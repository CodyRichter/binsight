import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router";
import classes from "./ViewChips.module.css";

export interface ViewChip {
  name: string;
  count: number;
  to: string;
  /** The one whose list is showing. */
  current: boolean;
}

interface ViewChipsProps {
  views: ViewChip[];
  /** After the views: the chip that picks a category. */
  children: ReactNode;
}

/** The views as one row of chips, where there is no room for the Views pane. */
export function ViewChips({ views, children }: ViewChipsProps) {
  const row = useRef<HTMLElement>(null);
  const shown = views.find((view) => view.current)?.to;
  useEffect(() => {
    // The row scrolls sideways on a phone, and a category's chip is at its end.
    const chosen = row.current?.querySelector("[aria-current], [data-checked]");
    chosen?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [shown, views.length]);
  return (
    <nav ref={row} className={classes.chips} aria-label="Views">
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
          <span className={classes.count}>{count}</span>
        </Link>
      ))}
      {children}
    </nav>
  );
}
