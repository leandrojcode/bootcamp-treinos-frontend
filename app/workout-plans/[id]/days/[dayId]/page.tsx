import Image from "next/image";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Calendar, Clock, Dumbbell, HelpCircle, Zap } from "lucide-react";
import { authClient } from "@/app/_lib/auth-client";
import { getWorkoutDayDetail } from "@/app/_lib/api/fetch-generated"
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BottomNav } from "@/app/_components/bottom-nav";
import { BackButton } from "./_components/back-button";
import { WorkoutSessionButton } from "./_components/workout-session-button";

interface WorkoutDayPageProps {
  params: Promise<{
    id: string;
    dayId: string;
  }>;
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

const WorkoutDayPage = async ({ params }: WorkoutDayPageProps) => {
  const { data: session } = await authClient.getSession({
    fetchOptions: {
      headers: await headers(),
    },
  });

  if (!session?.user) {
    redirect("/auth");
  }

  const { id, dayId } = await params;
  const response = await getWorkoutDayDetail(id, dayId);

  if (response.status !== 200) {
    notFound();
  }

  const workoutDay = response.data;
  const durationInMinutes = Math.round(
    workoutDay.estimatedDurationInSeconds / 60
  );
  const weekDayLabel =
    WEEK_DAY_LABELS[workoutDay.weekDay] || workoutDay.weekDay;

  const sortedExercises = [...workoutDay.exercises].sort(
    (a, b) => a.order - b.order
  );

  const inProgressSession = workoutDay.sessions.find(
    (s) => s.startedAt && !s.completedAt
  );
  const hasCompletedSession = workoutDay.sessions.some((s) =>
    Boolean(s.completedAt)
  );

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background pb-28 shadow-2xl">
      <header className="flex items-center justify-between px-4 py-4">
        <BackButton />
        <h1 className="font-heading text-lg font-bold tracking-tight">
          {workoutDay.isRest ? "Descanso" : "Treino de Hoje"}
        </h1>
        <div className="w-9" />
      </header>

      <main className="flex flex-1 flex-col gap-5 px-5">
        <div className="relative h-52 w-full overflow-hidden rounded-2xl bg-foreground text-background shadow-md">
          <Image
            src={workoutDay.coverImageUrl || "/login-bg.jpg"}
            alt={workoutDay.name}
            fill
            priority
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
              <h2 className="font-heading text-2xl font-bold tracking-tight">
                {workoutDay.name}
              </h2>
              <div className="mt-1.5 flex items-center gap-4 text-xs text-background/80">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {durationInMinutes}min
                </span>
                <span className="flex items-center gap-1">
                  <Dumbbell className="h-3.5 w-3.5" />
                  {sortedExercises.length}{" "}
                  {sortedExercises.length === 1 ? "exercício" : "exercícios"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {sortedExercises.map((exercise) => (
            <div
              key={exercise.id}
              className="flex items-center justify-between rounded-2xl border border-border bg-card p-4 shadow-xs"
            >
              <div className="flex flex-col gap-2">
                <h3 className="font-heading text-base font-bold tracking-tight">
                  {exercise.name}
                </h3>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="rounded-md bg-muted px-2.5 py-0.5 text-[11px] font-semibold uppercase text-muted-foreground"
                  >
                    {exercise.sets} SÉRIES
                  </Badge>
                  <Badge
                    variant="secondary"
                    className="rounded-md bg-muted px-2.5 py-0.5 text-[11px] font-semibold uppercase text-muted-foreground"
                  >
                    {exercise.reps} REPS
                  </Badge>
                  <Badge
                    variant="secondary"
                    className="flex items-center gap-1 rounded-md bg-muted px-2.5 py-0.5 text-[11px] font-semibold uppercase text-muted-foreground"
                  >
                    <Zap className="h-3 w-3" />
                    {exercise.restTimeInSeconds}S
                  </Badge>
                </div>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="cursor-pointer rounded-full text-muted-foreground hover:text-foreground"
              >
                <HelpCircle className="h-5 w-5" />
              </Button>
            </div>
          ))}
        </div>

        {!workoutDay.isRest && (
          <div className="mt-2">
            <WorkoutSessionButton
              workoutPlanId={id}
              workoutDayId={workoutDay.id}
              hasCompletedSession={hasCompletedSession}
              inProgressSessionId={inProgressSession?.id}
            />
          </div>
        )}
      </main>

      <BottomNav activePage="calendar" />
    </div>
  );
};

export default WorkoutDayPage;
