import { Calendar, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface RestDayCardProps {
  weekDay: string;
}

const WEEK_DAY_LABELS: Record<string, string> = {
  MONDAY: "SEGUNDA",
  TUESDAY: "TERÇA",
  WEDNESDAY: "QUARTA",
  THURSDAY: "QUINTA",
  FRIDAY: "SEXTA",
  SATURDAY: "SÁBADO",
  SUNDAY: "DOMINGO",
};

export const RestDayCard = ({ weekDay }: RestDayCardProps) => {
  const weekDayLabel = WEEK_DAY_LABELS[weekDay] || weekDay;

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-muted/60 p-5">
      <div>
        <Badge
          variant="secondary"
          className="gap-1.5 rounded-full bg-background px-3 py-1 text-xs font-semibold tracking-wider text-foreground shadow-2xs"
        >
          <Calendar className="h-3.5 w-3.5" />
          {weekDayLabel}
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        <Zap className="h-5 w-5 fill-primary text-primary" />
        <span className="font-heading text-xl font-bold tracking-tight">
          Descanso
        </span>
      </div>
    </div>
  );
};
