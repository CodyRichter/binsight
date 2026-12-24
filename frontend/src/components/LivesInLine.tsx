import { Link } from "react-router";
import classes from "./LivesInLine.module.css";

interface LivesInLineProps {
  /** "Lives in", or "Lived in" once it was deleted. */
  title: string;
  name: string;
  to: string;
  /** The names of the locations around it, the nearest first. */
  above: string[];
}

/** Where a location is, as one line under its name. */
export function LivesInLine({ title, name, to, above }: LivesInLineProps) {
  return (
    <p className={classes.line}>
      {title}{" "}
      <Link className={classes.place} to={to}>
        {name}
      </Link>
      {above.map((each) => `, ${each}`).join("")}
    </p>
  );
}
