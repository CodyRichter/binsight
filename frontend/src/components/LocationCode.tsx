import classes from "./LocationCode.module.css";

interface LocationCodeProps {
  code: string;
  /** On the location's own page, set apart as a code rather than a word. */
  marked?: boolean;
}

/** A location's code as it is printed on its label. */
export function LocationCode({ code, marked }: LocationCodeProps) {
  return (
    <span className={classes.code} data-marked={marked || undefined}>
      {code}
    </span>
  );
}
