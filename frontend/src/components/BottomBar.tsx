import { UnstyledButton, VisuallyHidden } from "@mantine/core";
import {
  IconHome,
  IconListDetails,
  IconPlus,
  IconScan,
  IconSettings,
  type Icon,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { CountBadge } from "./CountBadge";
import { entryLabel, type Destination, type NavItem } from "./navigation";
import classes from "./BottomBar.module.css";

interface BottomBarProps {
  current: Destination | null;
  /** How many items need details, over Views. */
  needsDetails?: number;
  onAdd?: () => void;
  onScan?: () => void;
}

function link(item: NavItem): ReactNode {
  const { name, to, icon: SlotIcon, needsDetails = 0, current } = item;
  return (
    <Link className={classes.slot} to={to} aria-current={current ? "page" : undefined}>
      <span className={classes.icon}>
        <SlotIcon aria-hidden />
        {needsDetails > 0 && (
          <span className={classes.waiting} aria-hidden>
            <CountBadge count={needsDetails} />
          </span>
        )}
      </span>
      <span aria-hidden>{name}</span>
      <VisuallyHidden component="span">{entryLabel(item)}</VisuallyHidden>
    </Link>
  );
}

function button(name: string, ButtonIcon: Icon, onClick?: () => void): ReactNode {
  if (!onClick) return null;
  return (
    <UnstyledButton
      className={classes.slot}
      data-add={name === "Add" || undefined}
      onClick={onClick}
    >
      <span className={classes.icon}>
        <ButtonIcon aria-hidden />
      </span>
      {name}
    </UnstyledButton>
  );
}

export function BottomBar({ current, needsDetails, onAdd, onScan }: BottomBarProps) {
  const views = { name: "Views", to: "/views", icon: IconListDetails, needsDetails };
  const settings = { name: "Settings", to: "/settings", icon: IconSettings };
  return (
    <nav className={classes.bar} aria-label="Main">
      {link({ name: "Home", to: "/", icon: IconHome, current: current === "home" })}
      {link({ ...views, current: current === "views" })}
      {button("Add", IconPlus, onAdd)}
      {button("Scan", IconScan, onScan)}
      {link({ ...settings, current: current === "settings" })}
    </nav>
  );
}
