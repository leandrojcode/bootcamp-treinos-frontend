import dayjs from "dayjs";

interface ConsistencyDayStatus {
  workoutDayCompleted: boolean;
  workoutDayStarted: boolean;
}

interface ConsistencyHeatmapProps {
  consistencyByDay: Record<string, ConsistencyDayStatus>;
}

const MONTH_NAMES = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

export const ConsistencyHeatmap = ({
  consistencyByDay,
}: ConsistencyHeatmapProps) => {
  const today = dayjs();
  const months = [
    today.subtract(2, "month"),
    today.subtract(1, "month"),
    today,
  ];

  return (
    <div className="flex w-full items-start justify-between gap-3 overflow-x-auto rounded-2xl border border-border bg-card p-4 shadow-xs">
      {months.map((monthDate) => {
        const monthStart = monthDate.startOf("month");
        const monthEnd = monthDate.endOf("month");
        const startOffset = monthStart.day() === 0 ? 6 : monthStart.day() - 1;
        const gridStart = monthStart.subtract(startOffset, "day");

        const weeks: dayjs.Dayjs[][] = [];
        let cursor = gridStart;

        while (cursor.isBefore(monthEnd) || cursor.isSame(monthEnd, "day")) {
          const week: dayjs.Dayjs[] = [];
          for (let i = 0; i < 7; i++) {
            week.push(cursor.add(i, "day"));
          }
          weeks.push(week);
          cursor = cursor.add(7, "day");
        }

        return (
          <div key={monthDate.format("YYYY-MM")} className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {MONTH_NAMES[monthDate.month()]}
            </span>

            <div className="flex gap-1.5">
              {weeks.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-1.5">
                  {week.map((day) => {
                    const isCurrentMonth = day.month() === monthDate.month();
                    if (!isCurrentMonth) {
                      return (
                        <div
                          key={day.format("YYYY-MM-DD")}
                          className="h-3.5 w-3.5"
                        />
                      );
                    }

                    const dateKey = day.format("YYYY-MM-DD");
                    const status = consistencyByDay?.[dateKey];

                    let cellClass = "border border-border bg-muted/40";
                    if (status?.workoutDayCompleted) {
                      cellClass = "bg-primary border border-primary";
                    } else if (status?.workoutDayStarted) {
                      cellClass = "bg-primary/35 border border-primary/50";
                    }

                    return (
                      <div
                        key={dateKey}
                        className={`h-3.5 w-3.5 rounded-[3px] transition-colors ${cellClass}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
