import { screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { answer, signedIn } from "@/lib/testing/routeTesting";
import { BackupSettings } from "./BackupSettings";

afterEach(() => {
  vi.unstubAllGlobals();
});

function takenDaysAgo(days: number, size: number) {
  const taken = new Date();
  taken.setDate(taken.getDate() - days);
  return { name: taken.toISOString(), taken_at: taken.toISOString(), size };
}

function stubBackend(...older: ReturnType<typeof takenDaysAgo>[]) {
  let kept = older;
  vi.stubGlobal(
    "fetch",
    vi.fn((path: string, init?: RequestInit) => {
      if (path === "/api/auth/status") return Promise.resolve(answer(200, signedIn));
      if (init?.method !== "POST") return Promise.resolve(answer(200, { backups: kept }));
      const taken = takenDaysAgo(0, 12_430_000);
      kept = [taken, ...kept];
      return Promise.resolve(answer(201, taken));
    }),
  );
}

test("only days with a backup can be picked, and picking one shows its size", async () => {
  stubBackend(takenDaysAgo(1, 820_000), takenDaysAgo(3, 640_000));
  const { user } = renderWithTheme(<BackupSettings />);
  expect(await screen.findByText("820 KB")).toBeVisible();
  const days = within(screen.getByRole("group", { name: "Backups kept" })).getAllByRole("button");
  expect(days).toHaveLength(2);
  expect(days[1]).toHaveAttribute("aria-pressed", "true");
  await user.click(days[0]);
  expect(screen.getByText("640 KB")).toBeVisible();
  expect(screen.queryByText("820 KB")).not.toBeInTheDocument();
});

test("Back up now shows the new backup, whichever day was picked", async () => {
  stubBackend(takenDaysAgo(1, 820_000), takenDaysAgo(3, 640_000));
  const { user } = renderWithTheme(<BackupSettings />);
  await screen.findByText("820 KB");
  await user.click(
    within(screen.getByRole("group", { name: "Backups kept" })).getAllByRole("button")[0],
  );
  await user.click(screen.getByRole("button", { name: "Back up now" }));
  expect(await screen.findByText("12.4 MB")).toBeVisible();
  expect(screen.getByText(/^Backed up today, /)).toBeVisible();
});

test("two backups on one day are both listed, under that day", async () => {
  stubBackend(takenDaysAgo(1, 820_000), takenDaysAgo(1, 640_000));
  renderWithTheme(<BackupSettings />);
  expect(await screen.findByText("820 KB")).toBeVisible();
  expect(screen.getByText("640 KB")).toBeVisible();
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Yesterday2");
});

test("with no backup yet it says so and still offers one", async () => {
  stubBackend();
  renderWithTheme(<BackupSettings />);
  expect(await screen.findByText("No backups yet")).toBeVisible();
  expect(screen.getByRole("button", { name: "Back up now" })).toBeEnabled();
});
