import { expect, test } from "vitest";
import { sampleLocation } from "@/lib/testing/sampleLocation";
import { newLocationType } from "./newLocationType";

test.each([
  ["Shelf 2", "shelf"],
  ["Bookshelves", "shelf"],
  ["Toolbox", "box"],
  ["Desk", "furniture"],
  ["Desk drawer", "drawer"],
  ["Shelf bin 3", "bin"],
  ["Cables", "bin"],
  ["Soundtracks", "bin"],
  ["", "bin"],
])("in a room, %o starts as a %s", (name, type) => {
  const room = sampleLocation({ id: "garage", type: "room" });
  expect(newLocationType(room, name)).toBe(type);
});

test("a location with no parent is a site, and one in a site a room, whatever its name", () => {
  expect(newLocationType(undefined, "Shelf")).toBe("site");
  expect(newLocationType(sampleLocation({ id: "home" }), "Box room")).toBe("room");
});
