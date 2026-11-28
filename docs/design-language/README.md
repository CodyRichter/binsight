# Design language

How Binsight looks, reads and is laid out. It applies to everything a person
sees. It is settled ([decision 0011](../decisions/0011-design-language.md)): to
change a rule, change this document first, then the code.

Binsight is used standing at a shelf, phone in one hand, a bin in the other.
The interface borrows from that world: black storage totes with yellow lids,
white sticker labels, steel shelving. It should feel like a well-labeled
garage, not like a dashboard.

## The idea in four rules

1. **Yellow means do.** `accent` is the only filled color on a page and marks
   the one action most likely wanted. If two things are yellow, one is wrong.
   On a location's page that thing is the add bar, so its header buttons are
   default buttons. Add in the navigation does not count.
2. **White means write.** `surface` is label stock. Fields, the add bar and
   sheets are white; the page behind them (`ground`) is not. If it is white,
   you can type on it or it is floating above the page.
3. **A code looks like its sticker.** A location's code is always a code chip:
   mono, boxed, paper-white even in dark mode.
4. **Rows, not cards.** Content is full-width rows divided by a hairline.
   Nothing on the page is a rounded box with a shadow.

## Words on the page

The app explains itself by its layout, not by sentences. A screen holds the
owner's data and the controls to change it, and almost nothing else.

- Every piece of text is one of four things: the owner's data, a short name
  for that data ("Serial number"), a control's label, or a message about
  something that just happened. Text that is none of these is deleted.
- The test: cover the text. If the owner can still do and know everything
  they could before, it goes.
- Nothing describes the page or a section. No sentence under a title, no
  description under a section header, no caption under a button, no help
  text beside a control. If a control needs a sentence to be understood,
  rename it or redesign it.
- Nothing narrates a change. No "Saved", "Updated just now" or "New"
  markers. The screen changing is the confirmation; a toast appears only
  when there is something to undo or a refusal to report. The one
  exception is Direct Print: the label comes out of a printer that is
  usually somewhere else, so a toast confirms it.
- No welcome text, tours, tips, or tooltips that carry information.
- A fact is said once per screen. A row does not repeat what the page title
  or section header already says.
- State numbers bare: "6 items", not "Total items: 6".
- The only full sentences allowed: a field's error, a dialog body, an empty
  state heading, and a single small line in settings where a consequence
  cannot be undone and cannot be guessed.

## Voice

Write the way you would label a bin: short, literal, no decoration.

- Use the [glossary](../glossary.md)'s words and only those.
- Sentence case everywhere. No full stop on buttons, headings or
  one-sentence toasts.
- A button is a verb that names what happens: "Move", "Mark found",
  "Mark missing". Never "OK", "Submit" or "Yes".
- A toast is the past tense of the button and names the thing: "Moved to
  Tools".
- An error says what is wrong, then what to do: "No location has the code
  ZZZ-999. Check the sticker and try again." No apology.
- Relative time in words: "3 weeks ago".
- Never nag. Nothing says "incomplete" or "needs attention". Optional fields
  are invisible until wanted.
- No exclamation marks, no emoji, no "successfully".

## The rest of it

Read the part for what you change; each `**Name**` lead starts that
component or template, so `grep -n "^\*\*Setting row" docs/design-language/*.md`
finds where to read from.

- [Tokens](tokens.md): Color, Type, Space, shape and size, Vertical rhythm, Icons and motion, States.
- [Layout](layout.md): The frame, Page templates, States every page in the frame handles, Sheets and the keyboard, Where things go on a page, Adding to the layout. In it, each as a bold lead: Installed, Top bar, Bottom bar, Location pane, Side navigation, Browse, List, Record, Task, Settings, Print, Print item row, Gate.
- [Components](components.md): Mantine, themed, Binsight components. In it, each as a bold lead: Button, Icon button, Menu, Text field, Checkbox, Segmented control, Filter chip, Tag, Toast, Dialog, Photo view, Editable text, Date field, Sheet, Scanner, Path, Code chip, Status badge, Quantity stepper, Thumbnail, Item row, Attachment row, Location row, History row, View row, Name row, Icon grid, Chosen value, Setting row, Settings group, Value row, List section, Add bar, Page header, Page lead, Selection bar, Task frame, Gate frame, Empty state, Page state.
- [Building it with Mantine](mantine.md).
