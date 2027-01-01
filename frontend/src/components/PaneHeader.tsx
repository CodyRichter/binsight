import { IconArrowsSort, IconCheck } from "@tabler/icons-react";
import { IconButton } from "./IconButton";
import classes from "./PaneHeader.module.css";

interface PaneHeaderProps {
  title: string;
  reordering?: boolean;
  /** Left out when there is nothing to put in order, or no right to. */
  onReorderingChange?: (reordering: boolean) => void;
}

/** What the rows under it in a pane are, and the one way into and out of putting its rows in order. */
export function PaneHeader({ title, reordering = false, onReorderingChange }: PaneHeaderProps) {
  const label = reordering ? "Done" : "Reorder";
  const Glyph = reordering ? IconCheck : IconArrowsSort;
  return (
    <div className={classes.header}>
      <h2 className={classes.title}>{title}</h2>
      {onReorderingChange && (
        <IconButton
          hoverSide="left"
          className={classes.reorder}
          variant={reordering ? "strong" : "quiet"}
          data-reordering={reordering || undefined}
          label={label}
          onClick={() => onReorderingChange(!reordering)}
        >
          <Glyph aria-hidden size={18} />
        </IconButton>
      )}
    </div>
  );
}
