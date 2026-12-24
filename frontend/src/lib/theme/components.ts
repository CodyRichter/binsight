import {
  ActionIcon,
  Badge,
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
  Switch,
  Tabs,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { Notifications } from "@mantine/notifications";
import classes from "./mantine.module.css";
import { sizes } from "./tokens";

const touchMin = "var(--bs-touch-min)";

const overlay = { backgroundOpacity: 1, color: "var(--bs-scrim)", blur: 0 };

const closeButton = { size: sizes["touch-min"], iconSize: 24, "aria-label": "Close" };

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
        "--button-height": touchMin,
        "--button-padding-x": "var(--bs-space-lg)",
        "--button-fz": "var(--mantine-font-size-md)",
      },
    }),
  }),
  // A spinner takes the color of the text around it, so it reads on any button's fill.
  Loader: Loader.extend({ classNames: { root: classes.loader } }),
  ActionIcon: ActionIcon.extend({
    defaultProps: { variant: "quiet" },
    vars: () => ({ root: { "--ai-size": touchMin } }),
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
  Switch: Switch.extend({
    defaultProps: { radius: "sm", withThumbIndicator: false },
    classNames: {
      body: classes.checkboxBody,
      input: classes.switchInput,
      track: classes.switchTrack,
      thumb: classes.switchThumb,
      label: classes.controlLabel,
    },
    vars: () => ({
      root: {
        "--switch-height": "24px",
        "--switch-width": "44px",
        "--switch-thumb-size": "16px",
        "--switch-track-label-padding": "2.5px",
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
  Badge: Badge.extend({
    defaultProps: { variant: "outline" },
    classNames: { root: classes.tag },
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
