import type { Backup } from "./useBackups";

const units = ["bytes", "KB", "MB", "GB", "TB"];
const shownDays = 14;

/** A backup's size as people read it: "820 KB", "12.4 MB". */
export function sizeText(bytes: number): string {
  let size = bytes;
  let unit = 0;
  while (size >= 1000 && unit < units.length - 1) {
    size /= 1000;
    unit += 1;
  }
  const shown = unit === 0 || size >= 100 ? Math.round(size) : Math.round(size * 10) / 10;
  return `${shown} ${units[unit]}`;
}

/** The two weeks that end today, the oldest day first. */
export function lastDays(today: Date): Date[] {
  return Array.from(
    { length: shownDays },
    (_, index) =>
      new Date(today.getFullYear(), today.getMonth(), today.getDate() - shownDays + 1 + index),
  );
}

/** The backups taken on a day, in the owner's time zone, newest first. */
export function backupsOn(backups: Backup[], day: Date): Backup[] {
  return backups.filter(
    (backup) => new Date(backup.taken_at).toDateString() === day.toDateString(),
  );
}

export function timeText(takenAt: string): string {
  return new Date(takenAt).toLocaleTimeString(undefined, { timeStyle: "short" });
}

/** When a backup was taken: "Backed up today, 9:20 PM", or with its date. */
export function takenText(takenAt: string, today: Date): string {
  const taken = new Date(takenAt);
  const day =
    taken.toDateString() === today.toDateString()
      ? "today"
      : taken.toLocaleDateString(undefined, { dateStyle: "medium" });
  return `Backed up ${day}, ${timeText(takenAt)}`;
}

function dayName(day: Date, today: Date, otherwise: Intl.DateTimeFormatOptions): string {
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (day.toDateString() === today.toDateString()) return "Today";
  if (day.toDateString() === yesterday.toDateString()) return "Yesterday";
  return day.toLocaleDateString(undefined, { month: "short", day: "numeric", ...otherwise });
}

/** A day as a section names it: "Today", "Yesterday" or "Tuesday, Dec 29". */
export function dayText(day: Date, today: Date): string {
  return dayName(day, today, { weekday: "long" });
}

/** A day where there is little room: "Today", "Yesterday" or "Dec 29". */
export function shortDayText(day: Date, today: Date): string {
  return dayName(day, today, {});
}
