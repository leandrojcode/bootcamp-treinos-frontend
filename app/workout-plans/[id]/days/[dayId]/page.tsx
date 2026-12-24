import Image from "next/image";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import dayjs from "dayjs";
import { Calendar, Clock, Dumbbell } from "lucide-react";
import { authClient } from "@/app/_lib/auth-client";
import {
  getHomeData,
  getUserTrainData,
  getWorkoutDayDetail,
} from "@/app/_lib/api/fetch-generated";
import { Badge } from "@/components/ui/badge";
import { BottomNav } from "@/app/_components/bottom-nav";
import { BackButton } from "./_components/back-button";
import { ExerciseCard } from "./_components/exercise-card";
import { WorkoutSessionButton } from "./_components/workout-session-button";
import { resolveCoverImage } from "@/app/_components/workout-day-card";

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

  const [homeRes, trainDataRes] = await Promise.all([
    getHomeData(dayjs().format("YYYY-MM-DD")),
    getUserTrainData(),
  ]);

  const hasActivePlan =
    homeRes.status === 200 && Boolean(homeRes.data.activeWorkoutPlanId);
  const hasTrainData =
    trainDataRes.status === 200 && Boolean(trainDataRes.data);

  if (!hasActivePlan || !hasTrainData) {
    redirect("/onboarding");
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
        <div className="relative h-52 w-full overflow-hidden rounded-2xl bg-zinc-950 text-white shadow-md">
          <Image
            src={resolveCoverImage(workoutDay.coverImageUrl, workoutDay.name)}
            alt={workoutDay.name}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-60"
          />

          <div className="absolute inset-0 bg-linear-to-t from-zinc-950/95 via-zinc-950/40 to-transparent" />

          <div className="relative z-10 flex h-full flex-col justify-between p-5">
            <div>
              <Badge
                variant="secondary"
                className="gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wider text-white backdrop-blur-md hover:bg-white/20"
              >
                <Calendar className="h-3.5 w-3.5" />
                {weekDayLabel}
              </Badge>
            </div>

            <div>
              <h2 className="font-heading text-2xl font-bold tracking-tight">
                {workoutDay.name}
              </h2>
              <div className="mt-1.5 flex items-center gap-4 text-xs text-white/80">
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
            <ExerciseCard
              key={exercise.id}
              name={exercise.name}
              sets={exercise.sets}
              reps={exercise.reps}
              restTimeInSeconds={exercise.restTimeInSeconds}
            />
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
