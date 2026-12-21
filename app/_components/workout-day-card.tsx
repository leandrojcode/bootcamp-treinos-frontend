import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, Dumbbell } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface WorkoutDayCardProps {
  id: string;
  workoutPlanId: string;
  name: string;
  weekDay: string;
  estimatedDurationInSeconds: number;
  exercisesCount: number;
  coverImageUrl?: string | null;
}

const VALID_LOCAL_IMAGES = new Set([
  "/home-banner.jpg",
  "/login-bg.jpg",
  "/plan-banner.jpg",
  "/profile-goal.jpg",
  "/workout-push.jpg",
  "/workout-pull.jpg",
  "/workout-legs.jpg",
  "/workout-upper.jpg",
  "/workout-core.jpg",
]);

export const resolveCoverImage = (url?: string | null, workoutName?: string) => {
  const normalized = (workoutName || "").toLowerCase();

  if (
    normalized.includes("core") ||
    normalized.includes("abdômen") ||
    normalized.includes("abdomen") ||
    normalized.includes("full body c") ||
    normalized.includes("resistência")
  ) {
    return "/workout-core.jpg";
  }

  if (
    normalized.includes("upper") ||
    normalized.includes("ombro") ||
    normalized.includes("braço") ||
    normalized.includes("superior")
  ) {
    return "/workout-upper.jpg";
  }

  if (
    normalized.includes("full body b") ||
    normalized.includes("potência") ||
    normalized.includes("perna") ||
    normalized.includes("leg") ||
    normalized.includes("lower") ||
    normalized.includes("inferior")
  ) {
    return "/workout-legs.jpg";
  }

  if (
    normalized.includes("costa") ||
    normalized.includes("pull") ||
    normalized.includes("puxar") ||
    normalized.includes("bíceps")
  ) {
    return "/workout-pull.jpg";
  }

  if (
    normalized.includes("full body") ||
    normalized.includes("peito") ||
    normalized.includes("push") ||
    normalized.includes("empurrar")
  ) {
    return "/workout-push.jpg";
  }

  if (url && VALID_LOCAL_IMAGES.has(url)) {
    return url;
  }

  return "/home-banner.jpg";
};

const WEEK_DAY_LABELS: Record<string, string> = {
  MONDAY: "SEGUNDA",
  TUESDAY: "TERÇA",
  WEDNESDAY: "QUARTA",
  THURSDAY: "QUINTA",
  FRIDAY: "SEXTA",
  SATURDAY: "SÁBADO",
  SUNDAY: "DOMINGO",
};

export const WorkoutDayCard = ({
  id,
  workoutPlanId,
  name,
  weekDay,
  estimatedDurationInSeconds,
  exercisesCount,
  coverImageUrl,
}: WorkoutDayCardProps) => {
  const durationInMinutes = Math.round(estimatedDurationInSeconds / 60);
  const weekDayLabel = WEEK_DAY_LABELS[weekDay] || weekDay;

  return (
    <Link href={`/workout-plans/${workoutPlanId}/days/${id}`} className="block">
      <div className="relative h-52 w-full overflow-hidden rounded-2xl bg-foreground text-background shadow-md transition-transform active:scale-[0.99]">
      <Image
          src={resolveCoverImage(coverImageUrl, name)}
          alt={name}
          fill
          sizes="100vw"
          className="object-cover object-center opacity-60"
        />

        <div className="absolute inset-0 bg-linear-to-t from-foreground/95 via-foreground/40 to-transparent" />

        <div className="relative z-10 flex h-full flex-col justify-between p-5">
          <div>
            <Badge
              variant="secondary"
              className="gap-1.5 rounded-full bg-background/15 px-3 py-1 text-xs font-semibold tracking-wider text-background backdrop-blur-md hover:bg-background/20"
            >
              <Calendar className="h-3.5 w-3.5" />
              {weekDayLabel}
            </Badge>
          </div>

          <div>
            <h3 className="font-heading text-2xl font-bold tracking-tight">
              {name}
            </h3>
            <div className="mt-1.5 flex items-center gap-4 text-xs text-background/80">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {durationInMinutes}min
              </span>
              <span className="flex items-center gap-1">
                <Dumbbell className="h-3.5 w-3.5" />
                {exercisesCount}{" "}
                {exercisesCount === 1 ? "exercício" : "exercícios"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};
