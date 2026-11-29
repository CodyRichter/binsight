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

function PaneEdge({ pane }: { pane: RefObject<HTMLElement | null> }) {
  const { width, min, max, resize, reset } = usePaneWidth();
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const left = pane.current?.getBoundingClientRect().left ?? 0;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) resize(event.clientX - left);
  };
  const keys: Record<string, () => void> = {
    ArrowLeft: () => resize(width - keyStep),
    ArrowRight: () => resize(width + keyStep),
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
      aria-label="Resize locations"
      aria-valuenow={width}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
      onPointerMove={drag}
      onDoubleClick={reset}
      onKeyDown={onKeyDown}
    />
  );
}

/** The location pane beside the page, its right edge dragged to make it wider or narrower. */
export function PaneAside({ pane }: { pane: ReactNode }) {
  const aside = useRef<HTMLElement>(null);
  if (!pane) return null;
  return (
    <>
      <aside ref={aside} className={classes.pane} aria-label="Locations">
        {pane}
      </aside>
      <PaneEdge pane={aside} />
    </>
  );
}
