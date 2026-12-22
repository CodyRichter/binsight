import { useId, type ReactNode } from "react";
import { Link } from "react-router";
import classes from "./Section.module.css";

interface SectionProps {
  title: string;
  /** The page of what the section shows, opened by its title. */
  to?: string;
  /** A whole place of its own on the home page, its title as large as the page's. */
  large?: boolean;
  /** Inside a large section, whose title is one level up. */
  nested?: boolean;
  /** Beside the title in muted text: "2 items". */
  count?: string;
  /** Controls for the whole section, beside its title. */
  controls?: ReactNode;
  children: ReactNode;
}

/** A named part of a page that holds something other than rows. */
export function Section(props: SectionProps) {
  const { title, to, large, nested, count, controls, children } = props;
  const titleId = useId();
  const Heading = nested ? "h3" : "h2";
  return (
    <section className={classes.section} data-large={large || undefined} aria-labelledby={titleId}>
      <div className={classes.header}>
        <Heading id={titleId} className={classes.title}>
          {to ? <Link to={to}>{title}</Link> : title}
        </Heading>
        {count && <span className={classes.count}>{count}</span>}
        {controls}
      </div>
      {children}
    </section>
  );
}
