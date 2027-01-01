import { Title } from "@mantine/core";
import { useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { AreaTabs, type Area } from "./AreaTabs";
import classes from "./ContentsAreas.module.css";

interface ContentsAreasProps {
  /** What the page is about: its name, where it is and what is done to it. */
  header: ReactNode;
  /** Its photo and what is known of it; left out when there is nothing to show. */
  details?: ReactNode;
  /** How many things are inside, once that is known. */
  count?: number;
  /** The same in words: "2 locations, 5 items", or that it is empty. */
  words?: string;
  /** Picks which of the things inside show. */
  filter?: ReactNode;
  /** What acts on everything inside. */
  controls: ReactNode;
  /** The things inside. */
  children: ReactNode;
}

const besideFrom = 800;
// A scrollbar that comes with one arrangement and not the other must not flip it back.
const besideUntil = 780;

/** Whether the areas have room side by side, which the location pane's width changes too. */
function useBeside(areas: RefObject<HTMLDivElement | null>): boolean {
  const [beside, setBeside] = useState(false);
  useLayoutEffect(() => {
    const element = areas.current;
    if (!element) return undefined;
    const measure = () =>
      setBeside((was) => element.clientWidth >= (was ? besideUntil : besideFrom));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [areas]);
  return beside;
}

function besideHeading({ words, filter, controls }: ContentsAreasProps, titleId: string) {
  return (
    <div className={classes.heading}>
      <Title order={2} id={titleId}>
        Inside
      </Title>
      {words && <span className={classes.words}>{words}</span>}
      {filter && <div className={classes.filter}>{filter}</div>}
      <div className={classes.controls}>{controls}</div>
    </div>
  );
}

/** The tab already names and counts what is inside, so only what it leaves out. */
function stackedHeading({ count, words, filter }: ContentsAreasProps) {
  if (!filter && count !== 0) return null;
  return (
    <div className={classes.heading}>
      {count === 0 && <span className={classes.words}>{words}</span>}
      {filter && <div className={classes.filter}>{filter}</div>}
    </div>
  );
}

/** A location's page: what it is on the left, and what is inside it on the right or by tabs. */
export function ContentsAreas(props: ContentsAreasProps) {
  const { header, details, count, controls, children } = props;
  const areas = useRef<HTMLDivElement>(null);
  const beside = useBeside(areas);
  const [shown, setShown] = useState<Area>("inside");
  const id = useId();
  const panel = (area: Area) => ({
    role: "tabpanel",
    id: `${id}-panel-${area}`,
    "aria-labelledby": `${id}-tab-${area}`,
    hidden: shown !== area,
  });
  return (
    <div ref={areas} className={classes.areas} data-areas={beside ? "beside" : "stacked"}>
      <div className={classes.subject}>
        {header}
        {!beside && (
          <div className={classes.tabs}>
            <AreaTabs
              id={id}
              shown={shown}
              onShow={setShown}
              count={count}
              detailed={Boolean(details)}
            />
            {shown === "inside" && controls}
          </div>
        )}
        {details && (
          <section
            className={classes.details}
            {...(beside ? { "aria-label": "Details" } : panel("details"))}
          >
            {details}
          </section>
        )}
      </div>
      <section
        className={classes.inside}
        {...(beside ? { "aria-labelledby": `${id}-title` } : panel("inside"))}
      >
        {beside ? besideHeading(props, `${id}-title`) : stackedHeading(props)}
        {children}
      </section>
    </div>
  );
}
