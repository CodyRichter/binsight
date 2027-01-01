import classes from "./LocationCode.module.css";

/** A location's code as it is printed on its label. */
export function LocationCode({ code }: { code: string }) {
  return <span className={classes.code}>{code}</span>;
}
