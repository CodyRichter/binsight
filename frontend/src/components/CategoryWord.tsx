import classes from "./CategoryWord.module.css";

interface CategoryWordProps {
  category: string;
  /** Left out for someone who may not change it. */
  onChange?: () => void;
}

/** What kind of thing an item is, in quiet words beside its name. */
export function CategoryWord({ category, onChange }: CategoryWordProps) {
  if (!onChange) return <span className={classes.word}>{category}</span>;
  return (
    <button
      type="button"
      className={classes.word}
      aria-label={`Category: ${category}`}
      onClick={onChange}
    >
      {category}
    </button>
  );
}
