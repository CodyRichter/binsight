import { expect, test } from "vitest";
import type { HistoryEntry } from "./useItemHistory";
import { whatHappened } from "./whatHappened";

type Change = HistoryEntry["changes"][number];

function entry(action: string, before: HistoryEntry["changes"][number]["before"], after = {}) {
  return {
    id: "entry",
    at: "2026-11-16T12:00:00Z",
    actor: "app",
    username: "sam",
    name: null,
    photo_url: null,
    action,
    changes: [{ record_type: "item", record_id: "item", before, after }],
    undone_by: null,
  } satisfies HistoryEntry;
}

test("adding an item reads Added", () => {
  expect(whatHappened(entry("item.created", null, { name: "HDMI cable" }), "item")).toBe("Added");
});

test("a quantity change reads from the old number to the new one", () => {
  const changed = entry("item.updated", { quantity: 3 }, { quantity: 4 });
  expect(whatHappened(changed, "item")).toBe("Quantity changed from 3 to 4");
});

test("adding several at once reads Added", () => {
  expect(whatHappened(entry("items.created", null, { name: "Patch cable" }), "item")).toBe("Added");
});

test("an item brought in from a file reads Imported", () => {
  expect(whatHappened(entry("items.imported", null, { name: "Drill" }), "item")).toBe("Imported");
});

test("naming an item reads Named and the name", () => {
  const named = entry("item.named", { name: null }, { name: "Multimeter" });
  expect(whatHappened(named, "item")).toBe("Named Multimeter");
});

test("an undo reads Undone", () => {
  expect(whatHappened(entry("history.undone", { quantity: 4 }, { quantity: 3 }), "item")).toBe(
    "Undone",
  );
});

test("a move reads Moved", () => {
  const moved = entry("item.moved", { home_location_id: "cables" }, { home_location_id: "tools" });
  expect(whatHappened(moved, "item")).toBe("Moved");
});

test("an action with no wording is a bug, not a blank row", () => {
  expect(() => whatHappened(entry("location.merged", {}), "item")).toThrow("location.merged");
});

test("deleting and restoring read Deleted and Restored", () => {
  const at = "2026-11-16T12:00:00+00:00";
  expect(
    whatHappened(entry("item.deleted", { deleted_at: null }, { deleted_at: at }), "item"),
  ).toBe("Deleted");
  expect(
    whatHappened(entry("item.restored", { deleted_at: at }, { deleted_at: null }), "item"),
  ).toBe("Restored");
});

test("a check that marked the item missing says so", () => {
  const checked = entry("location.checked", { status: "in_place" }, { status: "missing" });
  expect(whatHappened(checked, "item")).toBe("Marked as missing in a check");
});

test("a detail change names the detail", () => {
  const changed = entry("item.updated", { serial_number: null }, { serial_number: "SN-1" });
  expect(whatHappened(changed, "item")).toBe("Serial number changed");
  expect(
    whatHappened(entry("item.updated", { category_id: null }, { category_id: "c" }), "item"),
  ).toBe("Category changed");
});

test("a tag added or removed is named", () => {
  expect(
    whatHappened(entry("item.updated", { tags: ["hdmi"] }, { tags: ["4k", "hdmi"] }), "item"),
  ).toBe("Tagged 4k");
  expect(whatHappened(entry("item.updated", { tags: ["hdmi"] }, { tags: [] }), "item")).toBe(
    "Tag hdmi removed",
  );
});

test("several details changed at once read Details changed", () => {
  const changed = entry("item.updated", { brand: null, model: null }, { brand: "A", model: "B" });
  expect(whatHappened(changed, "item")).toBe("Details changed");
});

test("each status reads as what happened", () => {
  const words = (after: Change["after"]) =>
    whatHappened(entry("item.status_changed", { status: "in_place" }, after), "item");
  expect(words({ status: "out", out_at: "2026-11-16T12:00:00Z" })).toBe("Taken out");
  expect(words({ status: "out", out_with: "Sam" })).toBe("Lent to Sam");
  expect(words({ status: "in_place", out_with: null })).toBe("Put back");
  expect(words({ status: "missing" })).toBe("Marked as missing");
  expect(words({ status: "sold" })).toBe("Sold");
});

test("an item brought back from the archive reads Restored", () => {
  const restored = entry(
    "item.status_changed",
    { status: "sold", retired_at: "2026-11-16T12:00:00Z" },
    { status: "in_place", retired_at: null },
  );
  expect(whatHappened(restored, "item")).toBe("Restored");
});

test("handing over a thing that was already out reads who has it", () => {
  const handed = entry("item.status_changed", { out_with: null }, { out_with: "Sam" });
  expect(whatHappened(handed, "item")).toBe("Lent to Sam");
});

test("attaching a file reads Attached and its name", () => {
  const file = entry("item.file_attached", null, { kind: "file", filename: "Receipt.pdf" });
  expect(whatHappened(file, "item")).toBe("Attached Receipt.pdf");
});

test("removing an attachment reads Removed and its name, or what it was", () => {
  const named = entry("item.attachment_removed", { kind: "file", filename: "Manual.pdf" });
  expect(whatHappened(named, "item")).toBe("Removed Manual.pdf");
  const link = entry("item.attachment_removed", { kind: "link", filename: null });
  expect(whatHappened(link, "item")).toBe("Removed a link");
});

test("replacing a photo and choosing the main one read as what was done", () => {
  const replaced = entry("item.photo_replaced", null, { kind: "photo", filename: "new.jpg" });
  expect(whatHappened(replaced, "item")).toBe("Replaced a photo");
  const chosen = entry("item.main_photo_set", { position: 1 }, { position: -1 });
  expect(whatHappened(chosen, "item")).toBe("Main photo changed");
});

test("a merge reads from each side: the item folded in, and the one it went into", () => {
  const folded = entry("item.merged", { deleted_at: null }, { deleted_at: "2026-11-16T12:00:00Z" });
  expect(whatHappened(folded, "item")).toBe("Merged into another item");
  const into = entry("item.merged", { quantity: 3 }, { quantity: 4 });
  expect(whatHappened(into, "item")).toBe("Another item merged into this");
});
