import { VisuallyHidden } from "@mantine/core";
import type { ReactNode } from "react";
import { ListSection } from "./ListSection";
import { RecordColumns } from "./RecordColumns";
import { TileGrid } from "./TileGrid";
import classes from "./LoadingShapes.module.css";

interface LoadingShapesProps {
  /** What is on its way: a whole page, or the tiles or rows of one. */
  of: "home" | "location" | "item" | "tiles" | "rows";
  /** How many tiles or rows, where that is known already. */
  count?: number;
}

const mostShown = 12;

const shape = (part: string) => <div className={`${classes.shape} ${part}`} />;

function several(count: number, each: (index: number) => ReactNode): ReactNode[] {
  return Array.from({ length: Math.min(count, mostShown) }, (_, index) => each(index));
}

function header(actions: number): ReactNode {
  return (
    <div className={classes.header}>
      {shape(classes.title)}
      {actions > 0 && (
        <div className={classes.actions}>
          {several(actions, (index) => (
            <div key={index} className={`${classes.shape} ${classes.action}`} />
          ))}
        </div>
      )}
    </div>
  );
}

function tiles(count: number): ReactNode {
  return (
    <TileGrid>
      {several(count, (index) => (
        <li key={index} className={classes.tile}>
          {shape(classes.tilePhoto)}
          {shape(classes.tileName)}
        </li>
      ))}
    </TileGrid>
  );
}

function rows(count: number): ReactNode {
  return (
    <ListSection>
      {several(count, (index) => (
        <li key={index} className={classes.row}>
          {shape(classes.rowPhoto)}
          {shape(classes.rowName)}
        </li>
      ))}
    </ListSection>
  );
}

function itemPage(): ReactNode {
  const lines = (
    <div className={classes.lines}>
      {shape(classes.line)}
      {shape(classes.line)}
    </div>
  );
  return (
    <>
      {header(3)}
      <RecordColumns
        picture={shape(classes.photo)}
        facts={
          <>
            {lines}
            {lines}
          </>
        }
      />
    </>
  );
}

function locationPage(): ReactNode {
  return (
    <div className={classes.location}>
      <div className={classes.areas}>
        {header(3)}
        <div className={classes.tiles}>{tiles(6)}</div>
      </div>
    </div>
  );
}

function homePage(): ReactNode {
  return (
    <>
      {header(0)}
      <div className={classes.tiles}>{tiles(8)}</div>
    </>
  );
}

function shapesOf({ of, count = 6 }: LoadingShapesProps): ReactNode {
  if (of === "tiles") return tiles(count);
  if (of === "rows") return rows(count);
  const page = { home: homePage, location: locationPage, item: itemPage }[of];
  return page();
}

/** A page's layout in plain fills, while there is nothing of it to show yet. */
export function LoadingShapes(props: LoadingShapesProps) {
  return (
    <div className={classes.shapes} role="status">
      <VisuallyHidden>Loading</VisuallyHidden>
      <div aria-hidden>{shapesOf(props)}</div>
    </div>
  );
}
