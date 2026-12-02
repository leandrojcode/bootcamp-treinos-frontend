import { Flame } from "lucide-react";

interface ConsistencyDayStatus {
  workoutDayCompleted: boolean;
  workoutDayStarted: boolean;
}

interface ConsistencyTrackerProps {
  consistencyByDay: Record<string, ConsistencyDayStatus>;
  workoutStreak: number;
}

const ORDERED_DAYS = [
  { key: "MONDAY", label: "S" },
  { key: "TUESDAY", label: "T" },
  { key: "WEDNESDAY", label: "Q" },
  { key: "THURSDAY", label: "Q" },
  { key: "FRIDAY", label: "S" },
  { key: "SATURDAY", label: "S" },
  { key: "SUNDAY", label: "D" },
];

export const ConsistencyTracker = ({
  consistencyByDay,
  workoutStreak,
}: ConsistencyTrackerProps) => {
  return (
    <div className="flex items-stretch gap-3">
      <div className="flex flex-1 items-center justify-between rounded-2xl border border-border bg-card px-4 py-3.5 shadow-xs">
        {ORDERED_DAYS.map((day, index) => {
          const status = consistencyByDay?.[day.key];
          const isCompleted = status?.workoutDayCompleted;
          const isStarted = status?.workoutDayStarted;

          let boxClass = "bg-muted border border-border";
          if (isCompleted) {
            boxClass = "bg-primary border border-primary";
          } else if (isStarted) {
            boxClass = "bg-primary/35 border border-primary/50";
          }

          return (
            <div key={`${day.key}-${index}`} className="flex flex-col items-center gap-2">
              <div className={`h-6 w-6 rounded-md transition-colors ${boxClass}`} />
              <span className="text-[11px] font-medium text-muted-foreground">
                {day.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl bg-accent px-4 py-3 text-accent-foreground">
        <div className="flex items-center gap-1 font-heading text-lg font-bold">
          <Flame className="h-5 w-5 fill-primary text-primary" />
          <span>{workoutStreak}</span>
        </div>
      </div>
    </div>
  );
};
