import { UnstyledButton } from "@mantine/core";
import classes from "./DayGrid.module.css";

interface DayGridProps {
  label: string;
  /** Whole weeks, the oldest day first. */
  days: Date[];
  /** Whether something is kept from a day; one without is plain and can't be picked. */
  kept: (day: Date) => boolean;
  chosen?: Date;
  onChoose: (day: Date) => void;
}

const weekday = new Intl.DateTimeFormat(undefined, { weekday: "short" });
const fullDate = new Intl.DateTimeFormat(undefined, { dateStyle: "full" });

/** The last days in weeks, those that hold something filled, for picking one of them. */
export function DayGrid({ label, days, kept, chosen, onChoose }: DayGridProps) {
  return (
    <div role="group" aria-label={label} className={classes.grid}>
      {days.slice(0, 7).map((day) => (
        <span key={day.getDay()} aria-hidden className={classes.weekday}>
          {weekday.format(day).slice(0, 2)}
        </span>
      ))}
      {days.map((day) =>
        kept(day) ? (
          <UnstyledButton
            key={day.toISOString()}
            className={classes.day}
            aria-label={fullDate.format(day)}
            aria-pressed={day.toDateString() === chosen?.toDateString()}
            onClick={() => onChoose(day)}
          >
            {day.getDate()}
          </UnstyledButton>
        ) : (
          <span key={day.toISOString()} className={classes.day}>
            {day.getDate()}
          </span>
        ),
      )}
    </div>
  );
}
