import { expect, test } from "vitest";
import { backupsOn, lastDays, sizeText, takenText } from "./backupWords";

const today = new Date(2026, 10, 18, 21, 20);

function backupAt(taken: Date) {
  return { name: taken.toISOString(), taken_at: taken.toISOString(), size: 820_000 };
}

test("sizes read in the largest unit that keeps the number small", () => {
  expect(sizeText(512)).toBe("512 bytes");
  expect(sizeText(820_000)).toBe("820 KB");
  expect(sizeText(12_430_000)).toBe("12.4 MB");
  expect(sizeText(3_000_000_000)).toBe("3 GB");
});

test("the days shown are the two weeks that end today, across a month's end", () => {
  const days = lastDays(today).map((day) => `${day.getMonth() + 1}/${day.getDate()}`);
  expect(days).toHaveLength(14);
  expect([days[0], days[13]]).toEqual(["11/5", "11/18"]);
  expect(lastDays(new Date(2026, 11, 3))[0].getDate()).toBe(20);
});

test("a day holds only the backups taken on it, up to midnight here", () => {
  const late = backupAt(new Date(2026, 10, 17, 23, 59));
  const early = backupAt(new Date(2026, 10, 18, 0, 1));
  expect(backupsOn([early, late], today)).toEqual([early]);
});

test("today's backup says today, and an older one its date", () => {
  expect(takenText(today.toISOString(), today)).toMatch(/^Backed up today, /);
  expect(takenText(new Date(2026, 10, 9, 3).toISOString(), today)).toMatch(/^Backed up .*2026, /);
});
