import { expect, test } from "vitest";
import { sampleLocation } from "@/lib/testing/sampleLocation";
import { newLocationType } from "./newLocationType";
import type { Location } from "./useLocations";

function parent(type: Location["type"]): Location {
  return sampleLocation({ id: "parent", type });
}

test.each([
  [undefined, "site"],
  [parent("site"), "room"],
  [parent("room"), "bin"],
  [parent("shelf"), "bin"],
  [parent("bin"), "bin"],
])("inside %o a new location is a %s", (inside, type) => {
  expect(newLocationType(inside)).toBe(type);
});
