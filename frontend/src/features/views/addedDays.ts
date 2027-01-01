import type { ViewItem } from "./useViews";

interface AddedDays {
  title: string;
  items: ViewItem[];
}

function daysBefore(now: Date, days: number): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);
}

/** Items added lately, newest first, under when that was; weeks start on Sunday. */
export function addedDays(items: ViewItem[], now: Date): AddedDays[] {
  const starts = [
    { title: "Today", from: daysBefore(now, 0) },
    { title: "Yesterday", from: daysBefore(now, 1) },
    { title: "Earlier this week", from: daysBefore(now, now.getDay()) },
    { title: "Last week", from: daysBefore(now, now.getDay() + 7) },
    { title: "Earlier", from: new Date(0) },
  ];
  const titleOf = (item: ViewItem) =>
    starts.find(({ from }) => new Date(item.created_at) >= from)?.title;
  return starts
    .map(({ title }) => ({ title, items: items.filter((item) => titleOf(item) === title) }))
    .filter((days) => days.items.length > 0);
}
