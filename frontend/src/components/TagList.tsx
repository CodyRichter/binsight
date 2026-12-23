import { IconX } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import classes from "./TagList.module.css";

interface TagListProps {
  tags: string[];
  tagHref: (tag: string) => string;
  onRemoveTag?: (tag: string) => void;
  /** After the tags: the button that adds one. */
  adder?: ReactNode;
}

export function TagList({ tags, tagHref, onRemoveTag, adder }: TagListProps) {
  return (
    <div className={classes.list}>
      {tags.map((tag) => (
        <span key={tag} className={classes.item}>
          <Link to={tagHref(tag)} className={classes.tag}>
            {tag}
          </Link>
          {onRemoveTag && (
            <button
              type="button"
              className={classes.remove}
              aria-label={`Remove tag ${tag}`}
              onClick={() => onRemoveTag(tag)}
            >
              <IconX aria-hidden size={16} />
            </button>
          )}
        </span>
      ))}
      {adder}
    </div>
  );
}
