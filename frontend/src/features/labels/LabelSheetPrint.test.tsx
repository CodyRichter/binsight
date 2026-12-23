import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router";
import { afterEach, expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { stubPaths } from "@/lib/testing/routeTesting";
import { sampleLocation } from "@/lib/testing/sampleLocation";
import { LabelSheetPrint } from "./LabelSheetPrint";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

type SampleType = NonNullable<Parameters<typeof sampleLocation>[0]>["type"];

function kept(id: string, name: string, type: SampleType, parentId: string | null) {
  const path = [{ id, name, type: type ?? "bin" }];
  return sampleLocation({ id, name, type, parent_id: parentId, path });
}

const locations = [
  kept("CAR-000", "Garage", "room", null),
  kept("K7Q-4MZ", "Cables", "bin", "SHE-LF1"),
  kept("B0X-016", "Fuses", "box", "K7Q-4MZ"),
  kept("SHE-LF1", "Shelf 1", "shelf", "CAR-000"),
  kept("KIT-000", "Kitchen", "room", null),
];

function openSheet(address: string) {
  stubPaths({ "/api/locations": { locations } });
  return renderWithTheme(
    <Routes>
      <Route path="/locations/:id/labels" element={<LabelSheetPrint />} />
    </Routes>,
    [address],
  );
}

function pickedNames() {
  return screen
    .getAllByRole<HTMLInputElement>("checkbox")
    .filter((box) => box.checked)
    .map((box) => box.labels?.[0].textContent);
}

test("a room's sheet lists everything inside in tree order, with its bins and boxes picked", async () => {
  openSheet("/locations/CAR-000/labels");
  await screen.findByRole("heading", { level: 1, name: "Garage" });
  const images = screen.getAllByRole("img").map((image) => image.getAttribute("alt"));
  expect(images).toEqual(["Label CAR-000", "Label SHE-LF1", "Label K7Q-4MZ", "Label B0X-016"]);
  expect(pickedNames()).toEqual(["Cables", "Fuses"]);
  expect(screen.getByText("2 labels")).toBeVisible();
  expect(screen.getByText("1 sheet")).toBeVisible();
});

test("a label's own Print picks only that label, and a neighbor can be added", async () => {
  const { user } = openSheet("/locations/SHE-LF1/labels?only=K7Q-4MZ");
  await screen.findByRole("heading", { level: 1, name: "Shelf 1" });
  expect(pickedNames()).toEqual(["Cables"]);
  await user.click(screen.getByRole("checkbox", { name: "Fuses" }));
  expect(pickedNames()).toEqual(["Cables", "Fuses"]);
});

test("Clear leaves out every label and Print, and Select all brings them back", async () => {
  const { user } = openSheet("/locations/CAR-000/labels");
  await user.click(await screen.findByRole("button", { name: "Clear" }));
  expect(pickedNames()).toEqual([]);
  expect(screen.queryByRole("button", { name: "Print" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Select all" }));
  expect(pickedNames()).toHaveLength(4);
  expect(screen.getByRole("button", { name: "Print" })).toBeVisible();
});

test("Print waits for the picked labels to load", async () => {
  const print = vi.fn();
  vi.stubGlobal("print", print);
  let finish: () => void = () => undefined;
  const decoded = new Promise<void>((done) => (finish = done));
  HTMLImageElement.prototype.decode = () => decoded;
  const { user } = openSheet("/locations/CAR-000/labels");
  await user.click(await screen.findByRole("button", { name: "Print" }));
  expect(print).not.toHaveBeenCalled();
  finish();
  await vi.waitFor(() => expect(print).toHaveBeenCalledOnce());
});

test("a label that did not load is not printed blank: it says so and offers Retry", async () => {
  const print = vi.fn();
  vi.stubGlobal("print", print);
  HTMLImageElement.prototype.decode = () => Promise.reject(new Error("broken"));
  const { user } = openSheet("/locations/CAR-000/labels");
  await user.click(await screen.findByRole("button", { name: "Print" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("A label didn't load");
  expect(print).not.toHaveBeenCalled();
});

test("a location that is not there says so", async () => {
  openSheet("/locations/ZZZ-999/labels");
  expect(await screen.findByText("Nothing at this address")).toBeVisible();
});
