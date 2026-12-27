import { Title } from "@mantine/core";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { LocationCode } from "./LocationCode";
import { EditableText } from "./EditableText";
import { Path, type PathSegment } from "./Path";
import { StatusBadge, type Status } from "./StatusBadge";
import { timeAgo } from "./timeAgo";
import classes from "./PageHeader.module.css";

interface PageHeaderProps {
  title: string;
  /** What an empty title reads, in muted text, such as "Unnamed". */
  untitled?: string;
  /** What an empty title reads to someone who may give it one. */
  nameInvitation?: string;
  onRename?: (title: string) => void;
  /** What the title opens, when the page is only its overview: a site on the home page. */
  to?: string;
  /** The path above the title, on a printed page. */
  parents?: PathSegment[];
  /** After the status: what kind of thing it is, changed by tapping it. */
  category?: ReactNode;
  code?: string;
  /** The photo of the page's thing, across from its name. */
  photo?: ReactNode;
  /** Where the page's thing is, and its code, on a line under its name. */
  where?: ReactNode;
  status?: { status: Status; outWith?: string; count?: number };
  counts?: string[];
  /** Since when it has been as it is: after its status, or with a word where it has none. */
  since?: { words?: string; at: Date };
  actions?: ReactNode;
  /** In place of a row of actions, one slim button beside the words. */
  beside?: ReactNode;
}

function metaWords({ counts = [], since }: PageHeaderProps): ReactNode {
  const when = since && [since.words, timeAgo(since.at)].filter(Boolean).join(" ");
  const words = when ? [when, ...counts] : counts;
  if (words.length === 0) return null;
  return (
    <>
      {words.map((word) => (
        <span key={word} className={classes.count}>
          {word}
        </span>
      ))}
    </>
  );
}

function titleWords(props: PageHeaderProps): ReactNode {
  const { title, untitled, nameInvitation, onRename, to } = props;
  if (onRename) {
    return (
      <EditableText value={title} label="Name" invitation={nameInvitation} onSave={onRename} />
    );
  }
  if (to) return <Link to={to}>{title}</Link>;
  return title || untitled;
}

function titleLine(props: PageHeaderProps): ReactNode {
  const { status, category, code } = props;
  return (
    <div className={classes.title}>
      <Title order={1} tabIndex={-1}>
        {titleWords(props)}
      </Title>
      {status && <StatusBadge {...status} />}
      {metaWords(props)}
      {category}
      {code && <LocationCode code={code} />}
      {props.beside}
    </div>
  );
}

export function PageHeader(props: PageHeaderProps) {
  const { parents = [], photo, where, actions } = props;
  return (
    <header className={classes.header} data-pictured={Boolean(photo) || undefined}>
      <title>{`${props.title || props.untitled} – Binsight`}</title>
      <div className={classes.identity}>
        {parents.length > 0 && <Path segments={parents} linked />}
        {titleLine(props)}
        {where}
      </div>
      {photo && <div className={classes.photo}>{photo}</div>}
      {actions && <div className={classes.actions}>{actions}</div>}
    </header>
  );
}
