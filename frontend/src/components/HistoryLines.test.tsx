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

test("the latest change says when and who made it, and opens the older ones", () => {
  renderWithTheme(
    <HistoryLines
      lines={[
        { id: "2", happened: "Taken", at: now, by: "You" },
        { id: "1", happened: "Added", at: twoWeeksAgo, by: "Claude" },
      ]}
    />,
  );
  expect(screen.queryByText("Added")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Taken.*today · You/ }));
  expect(screen.getAllByRole("listitem")[1]).toHaveTextContent(/Added.*2 weeks ago · Claude/);
});

test("a single change is a line with nothing to open", () => {
  renderWithTheme(
    <HistoryLines lines={[{ id: "1", happened: "Added", at: twoWeeksAgo, by: "Claude" }]} />,
  );
  expect(screen.getByRole("listitem")).toHaveTextContent(/2 weeks ago · Claude/);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
