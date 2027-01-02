import {
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { usePaneWidth } from "./frameWidths";
import classes from "./Frame.module.css";

const keyStep = 16;

export interface Pane {
  /** What its rows are: "Locations", "Views" or "Settings". */
  name: string;
  rows: ReactNode;
}

interface PaneEdgeProps {
  pane: RefObject<HTMLElement | null>;
  name: string;
}

function PaneEdge({ pane, name }: PaneEdgeProps) {
  const { width, min, max, drag, keep, reset } = usePaneWidth();
  const reached = useRef<number>(undefined);
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const left = pane.current?.getBoundingClientRect().left ?? 0;
    reached.current = event.clientX - left;
    drag(reached.current);
  };
  const letGo = () => {
    if (reached.current !== undefined) keep(reached.current);
    reached.current = undefined;
  };
  const keys: Record<string, () => void> = {
    ArrowLeft: () => keep(width - keyStep),
    ArrowRight: () => keep(width + keyStep),
    Home: reset,
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = keys[event.key];
    if (!move) return;
    event.preventDefault();
    move();
  };
  return (
    <div
      className={classes.paneEdge}
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize ${name.toLowerCase()}`}
      aria-valuenow={width}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
      onPointerMove={follow}
      onLostPointerCapture={letGo}
      onDoubleClick={reset}
      onKeyDown={onKeyDown}
    />
  );
}

/** The pane beside the page, its right edge dragged to make it wider or narrower. */
export function PaneAside({ pane }: { pane?: Pane }) {
  const aside = useRef<HTMLElement>(null);
  if (!pane) return null;
  return (
    <>
      <aside ref={aside} className={classes.pane} aria-label={pane.name}>
        {pane.rows}
      </aside>
      <PaneEdge pane={aside} name={pane.name} />
    </>
  );
}
