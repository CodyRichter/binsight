import type { ReactNode } from "react";
import { Section } from "./Section";
import { TileGrid } from "./TileGrid";
import classes from "./TileSection.module.css";

interface TileSectionProps {
  title: string;
  /** Left out while there are more to read. */
  count?: number;
  controls?: ReactNode;
  children: ReactNode;
}

/** Tiles under a title, as one part of a List page. */
export function TileSection({ title, count, controls, children }: TileSectionProps) {
  return (
    <div className={classes.section}>
      <Section title={title} count={count?.toString()} controls={controls}>
        <TileGrid large>{children}</TileGrid>
      </Section>
    </div>
  );
}
