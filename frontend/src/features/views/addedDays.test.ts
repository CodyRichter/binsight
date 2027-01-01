import { expect, test } from "vitest";
import { addedDays } from "./addedDays";
import type { ViewItem } from "./useViews";

// Built in local time, as a day is the owner's own.
const added = (day: number, hour = 12) =>
  ({ id: `${day}-${hour}`, created_at: new Date(2026, 6, day, hour).toISOString() }) as ViewItem;

test("items are under the day they were added, and a day with none is left out", () => {
  // Thursday 30 July, so the week began on Sunday 26 July.
  const now = new Date(2026, 6, 30, 9);
  const items = [added(30, 1), added(29, 23), added(26), added(25), added(19), added(18)];
  expect(addedDays(items, now).map(({ title, items: all }) => [title, all.length])).toEqual([
    ["Today", 1],
    ["Yesterday", 1],
    ["Earlier this week", 1],
    ["Last week", 2],
    ["Earlier", 1],
  ]);
  expect(addedDays([added(18)], now).map(({ title }) => title)).toEqual(["Earlier"]);
});

test("on a Sunday and a Monday no day is in two groups", () => {
  const sunday = new Date(2026, 6, 26, 9);
  expect(addedDays([added(26, 1), added(25), added(24)], sunday).map((each) => each.title)).toEqual(
    ["Today", "Yesterday", "Last week"],
  );
  const monday = new Date(2026, 6, 27, 9);
  expect(addedDays([added(26), added(25)], monday).map((each) => each.title)).toEqual([
    "Yesterday",
    "Last week",
  ]);
});
