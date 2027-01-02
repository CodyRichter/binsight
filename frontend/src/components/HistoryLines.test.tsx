import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { HistoryLines } from "./HistoryLines";

const now = new Date("2026-06-15T12:00:00Z");
const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(now);
});

const added = { id: "1", happened: "Added", at: twoWeeksAgo, by: "AI Agent", mark: "A" };
const moved = { id: "2", happened: "Moved", at: twoWeeksAgo, by: "Alex", mark: "A" };
const taken = { id: "3", happened: "Taken", at: now, by: "You", mark: "S" };

test("the latest change and the first say who made them, and the ones between open", () => {
  renderWithTheme(<HistoryLines lines={[taken, moved, added]} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.getAllByRole("listitem")[1]).toHaveTextContent(/^AAdded.*2 weeks ago · AI Agent$/);
  fireEvent.click(screen.getByRole("button", { name: /Taken.*today · You/ }));
  expect(screen.getAllByRole("listitem")[1]).toHaveTextContent(/^AMoved.*Alex$/);
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
});

test("one change, or two, are lines with nothing to open", () => {
  const { rerender } = renderWithTheme(<HistoryLines lines={[added]} />);
  expect(screen.getByRole("listitem")).toHaveTextContent(/2 weeks ago · AI Agent/);
  rerender(<HistoryLines lines={[taken, added]} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
