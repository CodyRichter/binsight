import { screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { answer } from "@/lib/testing/routeTesting";
import { LabelPrintingSection } from "./LabelPrintingSection";

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubBackend() {
  const fetchMock = vi.fn((path: string, init?: RequestInit) => {
    if (path === "/api/locations") return Promise.resolve(answer(200, { locations: [] }));
    const saved = init?.method === "PATCH" ? "http://printer.local/print" : null;
    return Promise.resolve(answer(200, { print_address: saved }));
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

test("an admin saves the print address where it is shown", async () => {
  const fetchMock = stubBackend();
  const { user } = renderWithTheme(<LabelPrintingSection />);
  const field = await screen.findByRole("textbox", { name: "Print address" });
  expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
  await user.type(field, "http://printer.local/print");
  await user.click(screen.getByRole("button", { name: "Save" }));
  await vi.waitFor(() =>
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument(),
  );
  expect(screen.getByRole("textbox", { name: "Print address" })).toHaveValue(
    "http://printer.local/print",
  );
  const [, init] = fetchMock.mock.calls.find(([, sent]) => sent?.method === "PATCH") ?? [];
  expect(JSON.parse(String(init?.body))).toEqual({ print_address: "http://printer.local/print" });
});

test("Cancel puts the saved print address back without sending anything", async () => {
  const fetchMock = stubBackend();
  const { user } = renderWithTheme(<LabelPrintingSection />);
  const field = await screen.findByRole("textbox", { name: "Print address" });
  await user.type(field, "http://wrong");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(field).toHaveValue("");
  expect(fetchMock.mock.calls.every(([, init]) => init?.method !== "PATCH")).toBe(true);
});
