import { expect, test } from "vitest";
import { sampleLocation } from "@/lib/testing/sampleLocation";
import { ownLabelAddress, sheetsFor } from "./sheetLabels";

const garage = sampleLocation({ id: "CAR-000", type: "room", parent_id: null });
const cables = sampleLocation({ id: "K7Q-4MZ", type: "bin", parent_id: "CAR-000" });

test("ten labels fill a sheet and the next starts another", () => {
  expect([1, 10, 11, 20].map(sheetsFor)).toEqual([1, 1, 2, 2]);
});

test("a bin's Print opens the sheet of the room it is in", () => {
  expect(ownLabelAddress([garage, cables], "K7Q-4MZ")).toBe(
    "/locations/CAR-000/labels?only=K7Q-4MZ",
  );
});

test("a location with others inside, or with nothing around it, opens its own sheet", () => {
  const own = "/locations/CAR-000/labels?only=CAR-000";
  expect(ownLabelAddress([garage, cables], "CAR-000")).toBe(own);
  expect(ownLabelAddress([garage], "CAR-000")).toBe(own);
});
