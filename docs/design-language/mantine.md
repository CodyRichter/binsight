# Building it with Mantine

Part of the [design language](README.md), which says how Binsight looks, reads and is laid out.

The theme in `frontend/src/lib/theme/` sets all of this once, so pages
never style anything themselves.

| Mantine setting | Value |
| --------------- | ----- |
| `fontFamily`, `fontFamilyMonospace` | The two families, bundled |
| `headings` | `h1` is `text-title` (`text-title-phone` under 48em), `h2` is `text-heading`. No others. |
| `fontSizes` | `xs` 14, `sm` 14, `md` 16, `lg` 18, `xl` 28, in rem. `xs` matches `sm` so no 12px text exists. |
| `spacing` | `xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 24, `2xl` 32 |
| `radius` | `sm` 2, `md` 6, `photo` 8, `lg` 12; `defaultRadius` is `md` |
| `primaryColor` | A ten-shade yellow with `accent` at index 5 and `accent-hover` at 6; `primaryShade` 5 |
| `autoContrast` | On, so text on `accent` is dark |
| `shadows` | Every key is `shadow-overlay` |
| `cssVariablesResolver` | Sets the color tokens per color scheme, and points Mantine's body, text and dimmed colors at `surface`, `ink` and `muted` |
| `components` | Defaults so no page passes them: buttons and inputs 48px high; `ActionIcon` 48px; `Modal` and `Drawer` `radius-lg`, no blur; `Notifications` bottom, one at a time, 6 seconds |

In feature code:

- Use theme keys: `c="dimmed"`, `p="lg"`, `radius="sm"`. Text is `Title`
  (order 1 or 2) or `Text` with `size="md"` or `size="sm"`.
- Do not use `Paper` with a shadow, `Loader` in content, or `Popover` for
  explanation.
- Everything else here with no exceptions is enforced by
  `frontend/eslint.config.mjs`: raw colors and pixel sizes, styling and
  help-text props, sizes on buttons and inputs, `color`, variants, banned
  components, icon stroke, and CSS outside `src/components/`.

In components:

- A button with a look of its own is an `UnstyledButton`, not a `button` with
  the browser's look taken off.
- A component that draws the buttons in it smaller, or without their icons, sets
  the `--bs-button-*` and `--bs-icon-button-size` variables that
  `frontend/src/lib/theme/components.ts` reads. It never reaches for Mantine's
  class names.
- A file is chosen with `FilePicker`, built on `FileButton`.
