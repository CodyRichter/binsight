import { IconFileTypePdf, IconPhoto, IconWorld, IconX } from "@tabler/icons-react";
import { Photo } from "./Photo";
import classes from "./Attached.module.css";

export interface AttachedProps {
  kind: "photo" | "file" | "link";
  /** What it is called: a file's name, a link's name or address, or "Photo". */
  name: string;
  /** After the name, in muted text: a file's size, or a link's site. */
  detail?: string;
  /** The photo itself, or where tapping a file or link opens it, in a new tab. */
  href: string;
  /** For a file, whether it is a PDF rather than an image. */
  pdf?: boolean;
  /** For a photo, opens it at its whole size, where it can be removed too. */
  onView: () => void;
  /** Left out for someone who may not change the item. */
  onRemove?: () => void;
}

function iconOf({ kind, pdf }: AttachedProps) {
  if (kind === "link") return IconWorld;
  return pdf ? IconFileTypePdf : IconPhoto;
}

/** One photo, file or web link attached to an item, opened by tapping it. */
export function Attached(props: AttachedProps) {
  const { kind, name, detail, href, onView, onRemove } = props;
  if (kind === "photo") {
    return (
      <li>
        <button type="button" className={classes.photo} aria-label={name} onClick={onView}>
          <Photo photoUrl={href} size="row" />
        </button>
      </li>
    );
  }
  const Icon = iconOf(props);
  return (
    <li className={classes.file}>
      <a className={classes.name} href={href} target="_blank" rel="noreferrer">
        <Icon aria-hidden size={18} />
        <b>{name}</b>
        {detail && <span className={classes.detail}>{detail}</span>}
      </a>
      {onRemove && (
        <button
          type="button"
          className={classes.remove}
          aria-label={`Remove ${name}`}
          onClick={onRemove}
        >
          <IconX aria-hidden size={16} />
        </button>
      )}
    </li>
  );
}
