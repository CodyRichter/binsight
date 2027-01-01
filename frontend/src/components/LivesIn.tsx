import { IconChevronRight } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { Photo } from "./Photo";
import { Section } from "./Section";
import classes from "./LivesIn.module.css";

interface LivesInProps {
  /** "Lives in", "Goes back in" while it is away, or "Lived in" once it is archived. */
  title: string;
  name: string;
  to: string;
  /** The names of the locations around it, the outermost first. */
  above: string[];
  /** The outermost location's icon, 16px. */
  aboveIcon?: ReactNode;
  photo?: PhotoSource;
  /** What shows with no photo, 32px. */
  icon: ReactNode;
}

/** Where a thing is kept, apart from the thing itself: the location's picture, path and name. */
export function LivesIn(props: LivesInProps) {
  const { title, name, to, above, aboveIcon, photo, icon } = props;
  return (
    <Section title={title}>
      <Link className={classes.place} to={to}>
        <span className={classes.picture}>
          {photo ? <Photo className={classes.photo} photo={photo} size="row" /> : icon}
        </span>
        <span className={classes.words}>
          {above.length > 0 && (
            <span className={classes.above}>
              {above.map((each, index) => (
                <span key={index} className={classes.step}>
                  {index === 0 && aboveIcon}
                  {each}
                  {index < above.length - 1 && <IconChevronRight aria-hidden size={16} />}
                </span>
              ))}
            </span>
          )}
          <span className={classes.name}>{name}</span>
        </span>
        <IconChevronRight aria-hidden size={18} className={classes.arrow} />
      </Link>
    </Section>
  );
}
