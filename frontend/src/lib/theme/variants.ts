import {
  defaultVariantColorsResolver,
  type VariantColorResolverResult,
  type VariantColorsResolver,
} from "@mantine/core";
import { token } from "./tokens";

const buttonKinds: Record<string, VariantColorResolverResult> = {
  // Add, in the bars, and nothing else.
  accent: {
    background: token("accent"),
    hover: token("accent-hover"),
    color: token("on-accent"),
    border: "none",
  },
  strong: {
    background: token("inverse"),
    hover: `color-mix(in srgb, ${token("inverse")} 86%, ${token("surface")})`,
    color: token("on-inverse"),
    border: "none",
  },
  default: {
    background: token("fill"),
    hover: token("hover"),
    color: token("ink"),
    border: "none",
  },
  quiet: {
    background: "transparent",
    hover: token("fill"),
    color: token("ink"),
    border: "none",
  },
  "over-photo": {
    background: token("surface"),
    hover: token("inverse"),
    color: token("ink"),
    hoverColor: token("on-inverse"),
    border: "none",
  },
  risky: {
    background: token("fill"),
    hover: token("hover"),
    color: token("danger"),
    border: "none",
  },
  danger: {
    background: token("danger"),
    hover: `color-mix(in srgb, ${token("danger")} 86%, ${token("surface")})`,
    color: token("on-danger"),
    border: "none",
  },
};

// Menu.Item resolves its color through the "light" variant; only the destructive row uses one.
const dangerMenuItem: VariantColorResolverResult = {
  background: "transparent",
  hover: token("fill"),
  color: token("danger"),
  border: "none",
};

export const variantColorResolver: VariantColorsResolver = (input) => {
  if (input.color === "danger") return dangerMenuItem;
  return buttonKinds[input.variant] ?? defaultVariantColorsResolver(input);
};
