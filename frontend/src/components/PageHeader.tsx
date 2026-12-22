import { Title } from "@mantine/core";
import type { Icon } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { LocationCode } from "./LocationCode";
import { EditableText } from "./EditableText";
import { MoreMenu } from "./MoreMenu";
import { Path, type PathSegment } from "./Path";
import { StatusBadge, type Status } from "./StatusBadge";
import type { LocationType } from "./locationIcons";
import { Thumbnail } from "./Thumbnail";
import { timeAgo } from "./timeAgo";
import classes from "./PageHeader.module.css";

interface PageThumbnail {
  photoUrl?: string;
  locationType?: LocationType;
  locationIcon?: string | null;
  /** In place of the item's icon, such as the camera when tapping adds a photo. */
  icon?: Icon;
  /** Makes the thumbnail a button with this name. */
  action?: { label: string; onClick: () => void };
}

interface PageHeaderProps {
  title: string;
  /** What an empty title reads, in muted text, such as "Unnamed". */
  untitled?: string;
  onRename?: (title: string) => void;
  parents?: PathSegment[];
  /** After the status: what kind of thing it is, changed by tapping it. */
  category?: ReactNode;
  code?: string;
  /** Makes the code a button, named "Label {code}", that shows the label. */
  onCodeClick?: () => void;
  thumbnail?: PageThumbnail;
  status?: { status: Status; outWith?: string };
  summary?: { value: string; onSave?: (summary: string) => void };
  counts?: string[];
  /** Since when the page's thing has been as it is, read under the title: "Deleted 2 days ago". */
  since?: { words: string; at: Date };
  actions?: ReactNode;
  menu?: ReactNode;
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

function codeOf({ code, onCodeClick }: PageHeaderProps): ReactNode {
  if (!code) return null;
  if (!onCodeClick) return <LocationCode code={code} />;
  return (
    <button
      type="button"
      className={classes.codeButton}
      aria-label={`Label ${code}`}
      onClick={onCodeClick}
    >
      <LocationCode code={code} />
    </button>
  );
}

function titleLine(props: PageHeaderProps): ReactNode {
  const { title, untitled, onRename, status, category } = props;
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
      {codeOf(props)}
    </div>
  );
}

function thumbnailControl({ action, ...picture }: PageThumbnail): ReactNode {
  const shown = <Thumbnail {...picture} />;
  if (!action) return shown;
  return (
    <button
      type="button"
      className={classes.thumbnailButton}
      aria-label={action.label}
      onClick={action.onClick}
    >
      {shown}
    </button>
  );
}

function identity(props: PageHeaderProps): ReactNode {
  const { parents = [], summary } = props;
  const path = parents.length > 0 && <Path segments={parents} linked />;
  return (
    <div className={classes.identity}>
      {path}
      {titleLine(props)}
      {summary && (
        <EditableText
          value={summary.value}
          label="Summary"
          invitation="Add a summary"
          onSave={summary.onSave}
        />
      )}
    </div>
  );
}

export function PageHeader(props: PageHeaderProps) {
  const { thumbnail, actions, menu } = props;
  return (
    <header className={classes.header}>
      <title>{`${props.title || props.untitled} – Binsight`}</title>
      <div className={classes.top}>
        {thumbnail && thumbnailControl(thumbnail)}
        {identity(props)}
      </div>
      {(actions || menu) && (
        <div className={classes.actions}>
          {actions}
          {menu && <MoreMenu>{menu}</MoreMenu>}
        </div>
      )}
    </header>
  );
}
