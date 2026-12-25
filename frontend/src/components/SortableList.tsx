import {
  DndContext,
  MeasuringStrategy,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { IconGripVertical } from "@tabler/icons-react";
import {
  useEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import classes from "./LocationRow.module.css";

/** What a row needs to be put in order: its element, where it is drawn mid-drag, and what starts one. */
export interface SortableRowParts {
  rowRef: Ref<HTMLDivElement>;
  rowStyle: CSSProperties;
  dragging: boolean;
  listeners: ReturnType<typeof useSortable>["listeners"];
  handle: ReactNode;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}

interface SortableRowProps {
  id: string;
  /** Moves the row this many places down, or up when negative. */
  onStep: (step: 1 | -1) => void;
  children: (parts: SortableRowParts) => ReactNode;
}

const steps: Record<string, 1 | -1 | undefined> = { ArrowUp: -1, ArrowDown: 1 };

/** Alt with Up or Down moves the row, which keeps focus where it lands. */
function useStepKeys(index: number, onStep: SortableRowProps["onStep"]) {
  const stepped = useRef<HTMLElement>(null);
  useEffect(() => {
    stepped.current?.focus();
    stepped.current = null;
  }, [index]);
  return (event: KeyboardEvent<HTMLElement>) => {
    const step = steps[event.key];
    if (!event.altKey || !step) return;
    event.preventDefault();
    stepped.current = event.target as HTMLElement;
    onStep(step);
  };
}

function SortableRow({ id, onStep, children }: SortableRowProps) {
  const sortable = useSortable({ id });
  const { index, activeIndex, isOver } = sortable;
  const onKeyDown = useStepKeys(index, onStep);
  const lineShown = isOver && activeIndex !== index;
  const line = <li aria-hidden className={classes.dropLine} />;
  return (
    <>
      {lineShown && index < activeIndex && line}
      {children({
        rowRef: sortable.setNodeRef,
        rowStyle: { transform: CSS.Translate.toString(sortable.transform) },
        dragging: sortable.isDragging,
        listeners: sortable.listeners,
        handle: (
          <span className={classes.handle}>
            <IconGripVertical aria-hidden size={18} />
          </span>
        ),
        onKeyDown,
      })}
      {lineShown && index > activeIndex && line}
    </>
  );
}

interface SortableListProps<Row extends { id: string }> {
  rows: Row[];
  /** A row put at a new place, counting from 0 among these rows. */
  onMove: (row: Row, index: number) => void;
  /** The row, and after it whatever is listed under it, which stays put while it is dragged. */
  children: (row: Row, parts: SortableRowParts) => ReactNode;
}

const nothingMakesRoom = () => null;

// A press that stays put is a click, such as on a chevron.
const dragStart = { activationConstraint: { distance: 4 } };

// An open row closes as it is picked up, so the rows under it are somewhere else than they were.
const measuring = { droppable: { strategy: MeasuringStrategy.Always } };

/** Rows put in order by dragging them, or with Alt and the arrows on a focused row. */
export function SortableList<Row extends { id: string }>(props: SortableListProps<Row>) {
  const { rows, onMove, children } = props;
  const sensors = useSensors(useSensor(PointerSensor, dragStart));
  const dropped = ({ active, over }: DragEndEvent) => {
    const moving = rows.find((row) => row.id === active.id);
    if (moving && over && active.id !== over.id) {
      onMove(
        moving,
        rows.findIndex((row) => row.id === over.id),
      );
    }
  };
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      measuring={measuring}
      onDragEnd={dropped}
      // Its live region would otherwise sit inside the list, where only rows may.
      accessibility={{ container: document.body }}
    >
      <SortableContext items={rows} strategy={nothingMakesRoom}>
        {rows.map((row, index) => (
          <SortableRow
            key={row.id}
            id={row.id}
            onStep={(step) => rows[index + step] && onMove(row, index + step)}
          >
            {(parts) => children(row, parts)}
          </SortableRow>
        ))}
      </SortableContext>
    </DndContext>
  );
}
