import { useEffect, type KeyboardEvent, type RefObject } from "react";

/** The names of the rows showing, down the pane; a closed branch keeps its rows, out of reach. */
function rowNames(pane: HTMLElement): HTMLElement[] {
  const names = [...pane.querySelectorAll<HTMLElement>("[data-row-name]")];
  return names.filter((name) => !name.closest("[inert]"));
}

/** Leaves one tab stop in the pane, the lit row (or the first), so Tab passes it in one press. */
function keepOneTabStop(pane: HTMLElement) {
  const stop = pane.querySelector<HTMLElement>('[aria-current="page"]') ?? rowNames(pane)[0];
  for (const control of pane.querySelectorAll<HTMLElement>("a, button")) {
    control.tabIndex = control === stop ? 0 : -1;
  }
}

function toggleOf(name: HTMLElement, expanded: boolean) {
  const row = name.parentElement;
  return row?.querySelector<HTMLElement>(`button[aria-expanded="${String(expanded)}"]`);
}

/** The name of the row whose branch this one is listed in. */
function holderOf(name: HTMLElement) {
  const holder = name.closest("li")?.parentElement?.closest("li");
  return holder?.querySelector<HTMLElement>("[data-row-name]");
}

function stepIn(name: HTMLElement, next?: HTMLElement) {
  const closed = toggleOf(name, false);
  if (closed) closed.click();
  else if (next && holderOf(next) === name) next.focus();
}

function stepOut(name: HTMLElement) {
  const open = toggleOf(name, true);
  if (open) open.click();
  else holderOf(name)?.focus();
}

/** Up and Down move between the pane's rows; Right opens a branch or enters it, Left closes or leaves it. */
export function usePaneKeyboard(pane: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (pane.current) keepOneTabStop(pane.current);
  });
  return (event: KeyboardEvent<HTMLElement>) => {
    if (event.altKey) return;
    const names = rowNames(event.currentTarget);
    const index = names.findIndex((name) => name === document.activeElement);
    if (index < 0) return;
    const moves: Record<string, () => void> = {
      ArrowDown: () => names[index + 1]?.focus(),
      ArrowUp: () => names[index - 1]?.focus(),
      ArrowRight: () => stepIn(names[index], names[index + 1]),
      ArrowLeft: () => stepOut(names[index]),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    move();
  };
}
