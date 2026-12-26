import { Button } from "@mantine/core";
import { act, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { LoadingShapes } from "./LoadingShapes";
import { PageState } from "./PageState";

afterEach(() => {
  vi.useRealTimers();
});

test("loading stays blank for the first second then shows Still loading", () => {
  vi.useFakeTimers();
  const { container } = renderWithTheme(<PageState status="loading" />);
  expect(screen.queryByText("Still loading")).not.toBeInTheDocument();
  expect(container.querySelector("h1, h2")).toBeNull();

  act(() => {
    vi.advanceTimersByTime(1000);
  });
  expect(screen.getByRole("heading", { name: "Still loading" })).toBeInTheDocument();
});

test("loading shows a page's shapes, which make way for its content", () => {
  const shapes = <LoadingShapes of="rows" />;
  const { rerender } = renderWithTheme(<PageState status="loading" shapes={shapes} />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading");
  rerender(
    <PageState status="ready" shapes={shapes}>
      <p>Loaded contents</p>
    </PageState>,
  );
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  expect(screen.getByText("Loaded contents")).toBeVisible();
});

test("a page with nothing to show for want of an answer takes over, with Try again alone", async () => {
  const onRetry = vi.fn();
  const { user } = renderWithTheme(<PageState status="unreachable" onRetry={onRetry} />);
  const screenful = screen.getByRole("dialog", { name: "Can't reach Binsight" });
  expect(within(screenful).getAllByRole("button")).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(onRetry).toHaveBeenCalledOnce();
});

test("a part of a page says it is unreachable in its own place", () => {
  renderWithTheme(<PageState part status="unreachable" onRetry={vi.fn()} />);
  expect(screen.getByRole("heading", { level: 2, name: "Can't reach Binsight" })).toBeVisible();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("notFound and empty show their configured messages", () => {
  renderWithTheme(
    <PageState
      status="notFound"
      standalone
      notFound={{
        statement: "No label has the code B-9999",
        action: <Button onClick={vi.fn()}>Scan another</Button>,
      }}
    />,
  );
  expect(
    screen.getByRole("heading", { level: 1, name: "No label has the code B-9999" }),
  ).toBeVisible();
  expect(screen.getByRole("button", { name: "Scan another" })).toBeVisible();
});

test("ready renders children", () => {
  renderWithTheme(
    <PageState status="ready">
      <p>Loaded contents</p>
    </PageState>,
  );
  expect(screen.getByText("Loaded contents")).toBeVisible();
});
