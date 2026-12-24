import { Link } from "react-router";
import { LocationCode } from "./LocationCode";
import classes from "./LivesInLine.module.css";

interface Place {
  /** "Lives in", or "Lived in" once it was deleted. */
  title: string;
  name: string;
  to: string;
  /** The names of the locations around it, the nearest first. */
  above: string[];
}

interface LivesInLineProps {
  /** Left out for a site, which is inside nothing. */
  place?: Place;
  code: string;
}

/** Where a location is, then its code, as one line under its name. */
export function LivesInLine({ place, code }: LivesInLineProps) {
  return (
    <div className={classes.line}>
      {place && (
        <p className={classes.words}>
          {place.title}{" "}
          <Link className={classes.place} to={place.to}>
            {place.name}
          </Link>
          {place.above.map((each) => `, ${each}`).join("")}
        </p>
      )}
      <LocationCode code={code} marked />
    </div>
  );
}
