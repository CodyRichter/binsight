import { Title } from "@mantine/core";
import type { ReactNode } from "react";
import classes from "./PersonLead.module.css";

interface PersonLeadProps {
  mark: ReactNode;
  name: string;
  detail: string;
  /** Its name is the page's title, rather than under one. */
  titled?: boolean;
  /** What they can do to their account. */
  children: ReactNode;
}

/** Who the page is about, led by their picture, with what can be done. */
export function PersonLead({ mark, name, detail, titled, children }: PersonLeadProps) {
  return (
    <div className={classes.lead} data-titled={titled || undefined}>
      {titled && <title>{`${name} – Binsight`}</title>}
      {mark}
      <div className={classes.words}>
        {titled ? (
          <Title order={1} tabIndex={-1} className={classes.title}>
            {name}
          </Title>
        ) : (
          <h2 className={classes.name}>{name}</h2>
        )}
        <span className={classes.detail}>{detail}</span>
      </div>
      <div className={classes.actions}>{children}</div>
    </div>
  );
}
