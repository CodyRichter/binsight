import { Title } from "@mantine/core";
import type { ReactNode } from "react";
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
  onRename?: (title: string) => void;
  /** The path above the title, on a printed page. */
  parents?: PathSegment[];
  /** After the status: what kind of thing it is, changed by tapping it. */
  category?: ReactNode;
  code?: string;
  status?: { status: Status; outWith?: string; count?: number };
  counts?: string[];
  /** Since when the page's thing has been as it is, read under the title: "Deleted 2 days ago". */
  since?: { words: string; at: Date };
  actions?: ReactNode;
}

function metaWords({ counts = [], since }: PageHeaderProps): ReactNode {
  const words = since ? [...counts, `${since.words} ${timeAgo(since.at)}`] : counts;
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

function titleLine(props: PageHeaderProps): ReactNode {
  const { title, untitled, onRename, status, category, code } = props;
  return (
    <div className={classes.title}>
      <Title order={1} tabIndex={-1}>
        {onRename ? (
          <EditableText value={title} label="Name" invitation={untitled} onSave={onRename} />
        ) : (
          title || untitled
        )}
      </Title>
      {status && <StatusBadge {...status} />}
      {metaWords(props)}
      {category}
      {code && <LocationCode code={code} />}
    </div>
  );
}

export function PageHeader(props: PageHeaderProps) {
  const { parents = [], actions } = props;
  return (
    <header className={classes.header}>
      <title>{`${props.title || props.untitled} – Binsight`}</title>
      <div className={classes.identity}>
        {parents.length > 0 && <Path segments={parents} linked />}
        {titleLine(props)}
      </div>
      {actions && <div className={classes.actions}>{actions}</div>}
    </header>
  );
}
