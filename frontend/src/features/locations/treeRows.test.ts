import { expect, test } from "vitest";
import type { Item } from "@/features/items";
import { sampleLocation } from "@/lib/testing/sampleLocation";
import { canBeReordered, treeRows, type TreeRow } from "./treeRows";
import type { Location } from "./useLocations";

function location(id: string, parentId: string | null): Location {
  return sampleLocation({ id, type: parentId ? "bin" : "site", parent_id: parentId });
}

/** The rows in the order they read down the tree. */
function down(rows: TreeRow[]): TreeRow[] {
  return rows.flatMap((row) => (row.kind === "location" ? [row, ...down(row.inside)] : [row]));
}

const home = [
  location("home", null),
  location("garage", "home"),
  location("shelf", "garage"),
  location("cabin", null),
];

function shown(open: string[]) {
  return down(treeRows(home, new Set(open))).map((row) => [
    nameOf(row),
    row.depth,
    expandedOf(row),
  ]);
}

function nameOf(row: TreeRow) {
  return row.kind === "location" ? row.location.id : (row.item.name ?? "");
}

function expandedOf(row: TreeRow) {
  return row.kind === "location" && row.expanded;
}

test("a closed tree shows only the sites", () => {
  expect(shown([])).toEqual([
    ["home", 0, false],
    ["cabin", 0, false],
  ]);
});

test("an open location shows what it holds beneath it, one level deeper", () => {
  expect(shown(["home", "garage"])).toEqual([
    ["home", 0, true],
    ["garage", 1, true],
    ["shelf", 2, false],
    ["cabin", 0, false],
  ]);
});

test("a location inside a closed one stays hidden even when open itself", () => {
  expect(shown(["garage"])).toEqual([
    ["home", 0, false],
    ["cabin", 0, false],
  ]);
});

test("only a location holding others can expand", () => {
  const rows = treeRows(home, new Set(["cabin"]));
  expect(rows.map((row) => [nameOf(row), row.kind === "location" && row.hasChildren])).toEqual([
    ["home", true],
    ["cabin", false],
  ]);
});

test("listing items, an open location shows its items after the locations inside it", () => {
  const stocked = [...home.slice(0, 3), { ...location("cabin", null), direct_item_count: 1 }];
  stocked[1] = { ...stocked[1], direct_item_count: 1 };
  const itemsIn = new Map([
    ["garage", [{ name: "Drill" } as Item]],
    ["cabin", [{ name: "Kettle" } as Item]],
  ]);
  const rows = down(treeRows(stocked, new Set(["home", "garage", "cabin"]), itemsIn));
  expect(rows.map((row) => [row.kind, nameOf(row), row.depth])).toEqual([
    ["location", "home", 0],
    ["location", "garage", 1],
    ["location", "shelf", 2],
    ["item", "Drill", 2],
    ["location", "cabin", 0],
    ["item", "Kettle", 1],
  ]);
});

test("a location with items of its own says when they have not been read yet", () => {
  const stocked = [{ ...location("home", null), direct_item_count: 1 }];
  const read = (itemsIn: Map<string, Item[]>) =>
    treeRows(stocked, new Set(["home"]), itemsIn)[0].itemsRead;
  expect(read(new Map())).toBe(false);
  expect(read(new Map([["home", []]]))).toBe(true);
});

test("locations can be put in order once two are side by side", () => {
  expect(canBeReordered(home.slice(0, 3))).toBe(false);
  expect(canBeReordered(home)).toBe(true);
});
