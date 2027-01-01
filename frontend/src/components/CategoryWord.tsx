import { UnstyledButton } from "@mantine/core";
import type { ComponentProps } from "react";
import classes from "./CategoryWord.module.css";

interface CategoryWordProps extends Omit<ComponentProps<"button">, "children" | "onChange"> {
  category: string;
  /** Left out for someone who may not change it. */
  onChange?: () => void;
}

/** What kind of thing an item is, in quiet words beside its name. */
export function CategoryWord({ category, onChange, ...button }: CategoryWordProps) {
  if (!onChange) return <span className={classes.word}>{category}</span>;
  return (
    <UnstyledButton
      className={classes.word}
      aria-label={`Category: ${category}`}
      onClick={onChange}
      {...button}
    >
      {category}
    </UnstyledButton>
  );
}
