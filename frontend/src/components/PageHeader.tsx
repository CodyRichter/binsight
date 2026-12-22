import { ActionIcon, Menu, Title } from "@mantine/core";
import { IconDotsVertical, type Icon } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { LocationCode } from "./LocationCode";
import { EditableText } from "./EditableText";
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
  /** The path under the title at body size, since where an item is is what its page answers. */
  pathUnderTitle?: boolean;
  code?: string;
  /** Makes the code a button, named "Label {code}", that shows the label. */
  onCodeClick?: () => void;
  thumbnail?: PageThumbnail;
  status?: { status: Status; outWith?: string };
  summary?: { value: string; onSave?: (summary: string) => void };
  counts?: string[];
  /** Since when the page's thing has been as it is, read under the title: "Deleted 2 days ago". */
  since?: { words: string; at: Date };
  quantity?: ReactNode;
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
  const { title, untitled, onRename, status } = props;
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

function moreMenu(menu: ReactNode): ReactNode {
  return (
    <Menu position="bottom-start">
      <Menu.Target>
        <ActionIcon variant="default" aria-label="More">
          <IconDotsVertical aria-hidden />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>{menu}</Menu.Dropdown>
    </Menu>
  );
}

function identity(props: PageHeaderProps): ReactNode {
  const { parents = [], pathUnderTitle, summary, quantity } = props;
  const path = parents.length > 0 && <Path segments={parents} linked large={pathUnderTitle} />;
  return (
    <div className={classes.identity}>
      {!pathUnderTitle && path}
      {titleLine(props)}
      {pathUnderTitle && path}
      {summary && (
        <EditableText
          value={summary.value}
          label="Summary"
          invitation="Add a summary"
          onSave={summary.onSave}
        />
      )}
      {quantity && (
        <div className={classes.quantity}>
          <span aria-hidden>Quantity</span>
          {quantity}
        </div>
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
          {menu && moreMenu(menu)}
        </div>
      )}
    </header>
  );
}
