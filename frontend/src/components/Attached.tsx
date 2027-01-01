import { UnstyledButton } from "@mantine/core";
import { IconFileTypePdf, IconPhoto, IconWorld, IconX } from "@tabler/icons-react";
import { HoverLabel } from "./HoverLabel";
import classes from "./Attached.module.css";

export interface AttachedProps {
  kind: "file" | "link";
  /** What it is called: a file's name, or a link's name or address. */
  name: string;
  /** After the name, in muted text: a file's size, or a link's site. */
  detail?: string;
  /** Where tapping it opens it, in a new tab. */
  href: string;
  /** For a file, whether it is a PDF rather than an image. */
  pdf?: boolean;
  /** Left out for someone who may not change the item. */
  onRemove?: () => void;
}

function iconOf({ kind, pdf }: AttachedProps) {
  if (kind === "link") return IconWorld;
  return pdf ? IconFileTypePdf : IconPhoto;
}

/** One file or web link attached to an item, opened by tapping it. */
export function Attached(props: AttachedProps) {
  const { name, detail, href, onRemove } = props;
  const Icon = iconOf(props);
  return (
    <li className={classes.file}>
      <a className={classes.name} href={href} target="_blank" rel="noreferrer">
        <Icon aria-hidden size={18} />
        <b>{name}</b>
        {detail && <span className={classes.detail}>{detail}</span>}
      </a>
      {onRemove && (
        <HoverLabel label="Remove">
          <UnstyledButton
            className={classes.remove}
            aria-label={`Remove ${name}`}
            onClick={onRemove}
          >
            <IconX aria-hidden size={16} />
          </UnstyledButton>
        </HoverLabel>
      )}
    </li>
  );
}
