import { UnstyledButton, VisuallyHidden } from "@mantine/core";
import {
  IconChevronsLeft,
  IconChevronsRight,
  IconHome,
  IconListDetails,
  IconSettings,
} from "@tabler/icons-react";
import { Link } from "react-router";
import { BrandMark } from "./BrandMark";
import { CountBadge } from "./CountBadge";
import { HoverLabel } from "./HoverLabel";
import { HoverLabelGroup } from "./HoverLabelGroup";
import { entryLabel, type Destination, type NavItem } from "./navigation";
import classes from "./SideNavigation.module.css";

interface SideNavigationProps {
  current: Destination | null;
  needsDetails?: number;
  /** Shows only the icons of the entries, each named by its hover label. */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

function entry(item: NavItem, collapsed: boolean) {
  const { name, to, icon: EntryIcon, needsDetails = 0, current } = item;
  const label = entryLabel(item);
  return (
    <li key={to}>
      <HoverLabel label={label} position="right" disabled={!collapsed}>
        <Link className={classes.entry} to={to} aria-current={current ? "page" : undefined}>
          <EntryIcon aria-hidden size={20} className={classes.icon} />
          <span className={classes.name} aria-hidden>
            {name}
          </span>
          <VisuallyHidden component="span">{label}</VisuallyHidden>
          {needsDetails > 0 && (
            <span className={classes.waiting} aria-hidden>
              <CountBadge count={needsDetails} />
            </span>
          )}
        </Link>
      </HoverLabel>
    </li>
  );
}

function collapseToggle({ collapsed = false, onCollapsedChange }: SideNavigationProps) {
  if (!onCollapsedChange) return null;
  const Glyph = collapsed ? IconChevronsRight : IconChevronsLeft;
  const label = collapsed ? "Expand navigation" : "Collapse navigation";
  return (
    <HoverLabel label={label} position="right" disabled={!collapsed}>
      <UnstyledButton
        className={`${classes.entry} ${classes.toggle}`}
        aria-label={label}
        aria-expanded={!collapsed}
        onClick={() => onCollapsedChange(!collapsed)}
      >
        <Glyph aria-hidden size={20} className={classes.icon} />
        <span className={classes.name}>Collapse</span>
      </UnstyledButton>
    </HoverLabel>
  );
}

export function SideNavigation(props: SideNavigationProps) {
  const { current, needsDetails, collapsed = false } = props;
  const home = { name: "Home", to: "/", icon: IconHome, current: current === "home" };
  const views = { name: "Views", to: "/views", icon: IconListDetails, needsDetails };
  const settings = { name: "Settings", to: "/settings", icon: IconSettings };
  return (
    <HoverLabelGroup>
      <nav className={classes.navigation} aria-label="Main" data-collapsed={collapsed || undefined}>
        <div className={classes.brand}>
          <BrandMark />
          <span className={classes.name}>Binsight</span>
        </div>
        <div className={classes.entries}>
          <ul className={classes.list}>
            {entry(home, collapsed)}
            {entry({ ...views, current: current === "views" }, collapsed)}
          </ul>
        </div>
        <div className={classes.pinned}>
          <ul className={classes.list}>
            {entry({ ...settings, current: current === "settings" }, collapsed)}
          </ul>
          {collapseToggle(props)}
        </div>
      </nav>
    </HoverLabelGroup>
  );
}
