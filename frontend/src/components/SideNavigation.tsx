import { UnstyledButton } from "@mantine/core";
import {
  IconChevronsLeft,
  IconChevronsRight,
  IconHome,
  IconInbox,
  IconSettings,
} from "@tabler/icons-react";
import { Link } from "react-router";
import { BrandMark } from "./BrandMark";
import { HoverLabel } from "./HoverLabel";
import { HoverLabelGroup } from "./HoverLabelGroup";
import type { Destination, NavItem, NavSection } from "./navigation";
import classes from "./SideNavigation.module.css";

interface SideNavigationProps {
  current: Destination | null;
  inboxCount?: number;
  sections?: NavSection[];
  /** Shows only the icons of the entries and of each section, each named by its hover label. */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

function entry(item: NavItem, collapsed: boolean) {
  const { name, to, icon: EntryIcon, count, badge, current } = item;
  return (
    <li key={to}>
      <HoverLabel label={name} position="right" disabled={!collapsed}>
        <Link className={classes.entry} to={to} aria-current={current ? "page" : undefined}>
          <EntryIcon aria-hidden size={20} className={classes.icon} />
          <span className={classes.name}>{name}</span>
          {count !== undefined && (
            <span className={classes.count} data-badge={(badge && count > 0) || undefined}>
              {count}
            </span>
          )}
        </Link>
      </HoverLabel>
    </li>
  );
}

function sectionGroup(section: NavSection, collapsed: boolean) {
  const headingId = `nav-${section.id}`;
  const SectionIcon = section.icon;
  const items = collapsed ? [] : section.items;
  const current = section.current || (collapsed && section.items.some((item) => item.current));
  return (
    <div key={section.id} className={classes.section} role="group" aria-labelledby={headingId}>
      {section.to ? (
        <HoverLabel label={section.title} position="right" disabled={!collapsed}>
          <Link
            id={headingId}
            className={classes.sectionLink}
            to={section.to}
            aria-current={current ? "page" : undefined}
          >
            {SectionIcon && <SectionIcon aria-hidden size={20} className={classes.sectionIcon} />}
            <span className={classes.name}>{section.title}</span>
          </Link>
        </HoverLabel>
      ) : (
        <span id={headingId} className={classes.sectionTitle}>
          <span className={classes.name}>{section.title}</span>
        </span>
      )}
      {items.length > 0 && (
        <ul className={classes.list}>{items.map((item) => entry(item, collapsed))}</ul>
      )}
    </div>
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
  const { current, inboxCount, sections = [], collapsed = false } = props;
  const visibleSections = sections.filter((section) => section.items.length > 0 || section.to);
  const home = { name: "Home", to: "/", icon: IconHome, current: current === "home" };
  const inbox = { name: "Inbox", to: "/inbox", icon: IconInbox, count: inboxCount, badge: true };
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
            {entry({ ...inbox, current: current === "inbox" }, collapsed)}
          </ul>
          {visibleSections.map((section) => sectionGroup(section, collapsed))}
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
