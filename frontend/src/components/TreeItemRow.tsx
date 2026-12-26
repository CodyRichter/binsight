import { IconPointFilled } from "@tabler/icons-react";
import type { CSSProperties } from "react";
import { Link } from "react-router";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { Photo } from "./Photo";
import classes from "./LocationRow.module.css";

interface TreeItemRowProps {
  name: string;
  to: string;
  depth: number;
  photo?: PhotoSource;
  quantity: number;
  /** The item whose page is showing, lit in the location pane. */
  current?: boolean;
  /** No room beyond the name, for the narrow location pane. */
  compact?: boolean;
}

/** An item in a location tree, under the location it is kept in; it opens the item. */
export function TreeItemRow({
  name,
  to,
  depth,
  photo,
  quantity,
  current,
  compact,
}: TreeItemRowProps) {
  return (
    <li>
      <div
        className={classes.row}
        data-tree
        data-item
        data-current={current || undefined}
        data-compact={compact || undefined}
        style={{ "--depth": depth } as CSSProperties}
      >
        <span className={classes.toggleSpace} />
        {photo ? (
          <Photo className={classes.photo} photo={photo} size="row" />
        ) : (
          // A dot, not the package glyph, which a bin's icon resembles: items must not pass for locations.
          <IconPointFilled aria-hidden size={20} className={classes.type} />
        )}
        <Link
          className={classes.name}
          to={to}
          data-row-name
          aria-current={current ? "page" : undefined}
        >
          {name}
        </Link>
        {quantity > 1 && <span className={classes.count}>×{quantity}</span>}
      </div>
    </li>
  );
}
