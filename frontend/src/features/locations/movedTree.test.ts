import { expect, test } from "vitest";
import { sampleLocation } from "@/lib/testing/sampleLocation";
import { movedTree } from "./movedTree";
import type { Location } from "./useLocations";

function place(id: string, path: string[], parentId: string | null): Location {
  return sampleLocation({
    id,
    type: "bin",
    parent_id: parentId,
    path: path.map((step) => ({ id: step, name: step, type: "bin" })),
  });
}

test("a moved location takes everything inside it to the new parent", () => {
  const tree = [
    place("home", ["home"], null),
    place("shelf", ["home", "shelf"], "home"),
    place("cables", ["home", "shelf", "cables"], "shelf"),
    place("box", ["home", "shelf", "cables", "box"], "cables"),
    place("garage", ["home", "garage"], "home"),
  ];
  const moved = movedTree(tree, "cables", tree[4]);
  const paths = moved.map((location) => location.path.map((step) => step.id).join(">"));
  expect(paths).toEqual([
    "home",
    "home>shelf",
    "home>garage>cables",
    "home>garage>cables>box",
    "home>garage",
  ]);
  expect(moved[2].parent_id).toBe("garage");
  expect(moved[3].parent_id).toBe("cables");
});
