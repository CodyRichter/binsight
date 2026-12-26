import { act, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { bin, cable, renderRoutes, site, stubPaths } from "@/lib/testing/routeTesting";
import { routes } from "./routes";

const behind = "Can't reach Binsight. Showing what was last loaded.";
const home = {
  "/api/locations": { locations: [site, bin] },
  "/api/items": { items: [cable], next_cursor: null },
};

function loseConnection() {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
}

/** Long enough for everything that got no answer to be asked again. */
async function waitForNextTry() {
  await act(() => vi.advanceTimersByTimeAsync(6000));
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("a loaded page stays when a refresh gets no answer, and says so until one does", async () => {
  stubPaths(home);
  renderRoutes(routes, "/locations/cables");
  expect(await screen.findByRole("link", { name: "HDMI cable" })).toBeVisible();
  expect(screen.queryByText(behind)).not.toBeInTheDocument();

  loseConnection();
  act(() => void window.dispatchEvent(new Event("visibilitychange")));
  expect(await screen.findByText(behind)).toBeVisible();
  await waitForNextTry();
  expect(screen.getByRole("link", { name: "HDMI cable" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();

  stubPaths(home);
  await waitForNextTry();
  expect(screen.queryByText(behind)).not.toBeInTheDocument();
});

test("a page with nothing to show says so once, and opens by itself once Binsight answers", async () => {
  loseConnection();
  renderRoutes(routes, "/locations/cables");
  expect(await screen.findByText("Can't reach Binsight")).toBeVisible();
  await waitForNextTry();
  expect(screen.getByText("Can't reach Binsight")).toBeVisible();
  expect(screen.queryByText(behind)).not.toBeInTheDocument();

  stubPaths(home);
  await waitForNextTry();
  expect(await screen.findByRole("heading", { level: 1, name: "Cables" })).toBeVisible();
  expect(screen.queryByText("Can't reach Binsight")).not.toBeInTheDocument();
});
