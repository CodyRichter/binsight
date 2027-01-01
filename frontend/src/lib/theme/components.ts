import {
  Button,
  Checkbox,
  Chip,
  Drawer,
  Input,
  InputWrapper,
  Loader,
  Menu,
  Modal,
  SegmentedControl,
  Tabs,
} from "@mantine/core";
// eslint-disable-next-line no-restricted-imports -- the theme for the one that IconButton draws
import { ActionIcon } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { Notifications } from "@mantine/notifications";
import classes from "./mantine.module.css";
import { sizes } from "./tokens";

const touchMin = "var(--bs-touch-min)";

const overlay = { backgroundOpacity: 1, color: "var(--bs-scrim)", blur: 0 };

const closeButton = { size: sizes["touch-min"], iconSize: 24, "aria-label": "Close" };

// A component sizes the buttons in it by setting the --bs-button-* and --bs-icon-button-size here.
export const components = {
  Button: Button.extend({
    defaultProps: { variant: "default" },
    classNames: {
      root: classes.button,
      label: classes.buttonLabel,
      section: classes.buttonSection,
    },
    vars: () => ({
      root: {
        "--button-height": `var(--bs-button-height, ${touchMin})`,
        "--button-padding-x": "var(--bs-button-padding, var(--bs-space-lg))",
        "--button-fz": "var(--mantine-font-size-md)",
      },
    }),
  }),
  // A spinner takes the color of the text around it, so it reads on any button's fill.
  Loader: Loader.extend({ classNames: { root: classes.loader } }),
  ActionIcon: ActionIcon.extend({
    defaultProps: { variant: "quiet" },
    classNames: { root: classes.iconButton },
    vars: () => ({ root: { "--ai-size": `var(--bs-icon-button-size, ${touchMin})` } }),
  }),
  Input: Input.extend({
    classNames: { input: classes.input, section: classes.inputSection },
    vars: () => ({
      wrapper: { "--input-height": touchMin, "--input-fz": "var(--mantine-font-size-md)" },
    }),
  }),
  InputWrapper: InputWrapper.extend({
    classNames: { label: classes.inputLabel, error: classes.inputError },
  }),
  Checkbox: Checkbox.extend({
    classNames: {
      body: classes.checkboxBody,
      input: classes.checkboxInput,
      icon: classes.checkboxIcon,
      label: classes.controlLabel,
    },
    // A box is 28px; "sm" is bulk edit's 20px badge on a thumbnail.
    vars: (_theme, props) => ({
      root: {
        "--checkbox-size": props.size === "sm" ? "20px" : "28px",
        "--checkbox-radius": "var(--bs-radius-sm)",
      },
    }),
  }),
  SegmentedControl: SegmentedControl.extend({
    vars: () => ({ root: { "--sc-color": "var(--bs-surface)" } }),
    classNames: {
      root: classes.segmented,
      input: classes.segmentedInput,
      indicator: classes.segmentedIndicator,
      label: classes.segmentedLabel,
    },
  }),
  Tabs: Tabs.extend({
    classNames: {
      list: classes.tabList,
      tab: classes.tab,
    },
  }),
  Chip: Chip.extend({
    defaultProps: { variant: "outline", radius: "md" },
    classNames: { input: classes.chipInput, label: classes.chip, iconWrapper: classes.chipIcon },
  }),
  DateInput: DateInput.extend({
    defaultProps: {
      popoverProps: { shadow: "md", classNames: { dropdown: classes.calendar } },
    },
    classNames: {
      calendarHeader: classes.calendarHeader,
      calendarHeaderControl: classes.calendarControl,
      calendarHeaderLevel: classes.calendarLevel,
      weekday: classes.calendarWeekday,
      day: classes.calendarDay,
      monthsListControl: classes.calendarPick,
      yearsListControl: classes.calendarPick,
    },
  }),
  Menu: Menu.extend({
    // The placeholder is a focusable child a menu may not hold, so screen readers trip on it.
    defaultProps: { shadow: "md", radius: "photo", withInitialFocusPlaceholder: false },
    classNames: { dropdown: classes.menu, item: classes.menuItem, divider: classes.menuDivider },
  }),
  Modal: Modal.extend({
    defaultProps: {
      radius: "lg",
      shadow: "md",
      padding: "xl",
      overlayProps: overlay,
      closeButtonProps: closeButton,
    },
    classNames: {
      header: classes.overlayHeader,
      title: classes.overlayTitle,
      content: classes.overlayContent,
      close: classes.overlayClose,
    },
  }),
  Drawer: Drawer.extend({
    defaultProps: {
      radius: "lg",
      shadow: "md",
      padding: "lg",
      overlayProps: overlay,
      closeButtonProps: closeButton,
    },
    classNames: {
      header: classes.overlayHeader,
      title: classes.overlayTitle,
      content: classes.overlayContent,
      close: classes.overlayClose,
    },
  }),
  Notifications: Notifications.extend({
    defaultProps: { position: "bottom-left", limit: 1, autoClose: 6000 },
    classNames: { root: classes.toasts },
  }),
};
