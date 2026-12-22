import { Button } from "@mantine/core";
import { IconPackage } from "@tabler/icons-react";
import { Link } from "react-router";
import { ButtonRow } from "./ButtonRow";
import { Photo } from "./Photo";
import { StatusBadge } from "./StatusBadge";
import classes from "./OutStrip.module.css";

interface OutRowProps {
  /** Null for an item not named yet; it reads "Unnamed". */
  name: string | null;
  to: string;
  photoUrl?: string;
  outWith?: string;
  /** Since when, in words: "3 days ago". */
  since?: string;
  /** Where it lives, the nearest first; left out for an item in the inbox. */
  from?: string;
  /** Left out for someone who may not change it. */
  onPutBack?: () => void;
}

/** One thing that is out, how long it has been, and the button that puts it back. */
export function OutRow(props: OutRowProps) {
  const { to, photoUrl, outWith, since, from, onPutBack } = props;
  const name = props.name ?? "Unnamed";
  return (
    <li className={classes.row}>
      {photoUrl ? (
        <Photo className={classes.photo} photoUrl={photoUrl} size="row" />
      ) : (
        <span className={`${classes.photo} ${classes.icon}`}>
          <IconPackage aria-hidden size={24} />
        </span>
      )}
      <div className={classes.words}>
        <Link className={classes.name} to={to}>
          {name}
        </Link>
        <div className={classes.since}>
          <StatusBadge status="out" outWith={outWith} /> {since}
          {from && ` from ${from}`}
        </div>
      </div>
      {onPutBack && (
        <ButtonRow slim>
          <Button aria-label={`Put back ${name}`} onClick={onPutBack}>
            Put back
          </Button>
        </ButtonRow>
      )}
    </li>
  );
}
