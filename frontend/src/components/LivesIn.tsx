import { IconChevronRight } from "@tabler/icons-react";
import { Link } from "react-router";
import { LocationIcon } from "./LocationIcon";
import type { LocationType } from "./locationIcons";
import { Photo } from "./Photo";
import { Section } from "./Section";
import classes from "./LivesIn.module.css";

interface LivesInProps {
  /** Its home was here before it was sold, given away or thrown away. */
  past?: boolean;
  name: string;
  to: string;
  /** The names of the locations around it, the nearest first. */
  above: string[];
  photoUrl?: string;
  locationType: LocationType;
  locationIcon?: string | null;
}

/** Where a thing is kept, apart from the thing itself: the location's picture, name and path. */
export function LivesIn(props: LivesInProps) {
  const { past, name, to, above, photoUrl, locationType, locationIcon } = props;
  return (
    <Section title={past ? "Lived in" : "Lives in"}>
      <Link className={classes.place} to={to}>
        <span className={classes.picture}>
          {photoUrl ? (
            <Photo className={classes.photo} photoUrl={photoUrl} size="row" />
          ) : (
            <LocationIcon type={locationType} icon={locationIcon} size={32} />
          )}
        </span>
        <span className={classes.words}>
          <span className={classes.name}>{name}</span>
          {above.length > 0 && <span className={classes.above}>{above.join(", ")}</span>}
        </span>
        <IconChevronRight aria-hidden size={18} className={classes.arrow} />
      </Link>
    </Section>
  );
}
