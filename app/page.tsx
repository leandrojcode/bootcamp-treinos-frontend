import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import dayjs from "dayjs";
import { Dumbbell } from "lucide-react";
import { authClient } from "@/app/_lib/auth-client";
import { getHomeData, getUserTrainData } from "@/app/_lib/api/fetch-generated";
import { BottomNav } from "@/app/_components/bottom-nav";
import { ConsistencyTracker } from "@/app/_components/consistency-tracker";
import { WorkoutDayCard } from "@/app/_components/workout-day-card";

const HomePage = async () => {
  const { data: session } = await authClient.getSession({
    fetchOptions: {
      headers: await headers(),
    },
  });

  if (!session?.user) {
    redirect("/auth");
  }

  const today = dayjs().format("YYYY-MM-DD");
  const [homeRes, trainDataRes] = await Promise.all([
    getHomeData(today),
    getUserTrainData(),
  ]);

  const hasActivePlan =
    homeRes.status === 200 && Boolean(homeRes.data.activeWorkoutPlanId);
  const hasTrainData =
    trainDataRes.status === 200 && Boolean(trainDataRes.data);

  if (!hasActivePlan || !hasTrainData) {
    redirect("/onboarding");
  }

  const homeData = homeRes.status === 200 ? homeRes.data : null;
  const firstName = session.user.name.split(" ")[0];
  const todayWorkout = homeData?.todayWorkoutDay;
  const activePlanHref = homeData?.activeWorkoutPlanId
    ? `/workout-plans/${homeData.activeWorkoutPlanId}`
    : "/";
  const todayWorkoutHref =
    todayWorkout && !todayWorkout.isRest
      ? `/workout-plans/${todayWorkout.workoutPlanId}/days/${todayWorkout.id}`
      : activePlanHref;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background pb-24 shadow-2xl">
      <header className="relative flex h-72 w-full flex-col justify-between overflow-hidden rounded-b-[2rem] bg-zinc-950 p-6 text-white">
        <Image
          src="/home-banner.jpg"
          alt="Banner de treino"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-linear-to-t from-zinc-950/95 via-zinc-950/30 to-zinc-950/60" />

        <div className="relative z-10">
          <span className="font-heading text-2xl font-black italic tracking-tight uppercase">
            TRAIN<span className="text-indigo-400">.AI</span>
          </span>
        </div>

        <div className="relative z-10 flex items-end justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight">
              Olá, {firstName}
            </h1>
            <p className="text-sm text-white/80">Bora treinar hoje?</p>
          </div>

          <Link
            href={todayWorkoutHref}
            className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-md transition-colors hover:bg-indigo-500"
          >
            Bora!
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-6 px-5 pt-6">
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold tracking-tight">
              Consistência
            </h2>
            <Link
              href="/stats"
              className="text-xs font-medium text-primary hover:underline"
            >
              Ver histórico
            </Link>
          </div>

          <ConsistencyTracker
            consistencyByDay={homeData?.consistencyByDay ?? {}}
            workoutStreak={homeData?.workoutStreak ?? 0}
          />
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold tracking-tight">
              Treino de Hoje
            </h2>
            <Link
              href={activePlanHref}
              className="text-xs font-medium text-primary hover:underline"
            >
              Ver treinos
            </Link>
          </div>

          {todayWorkout && !todayWorkout.isRest ? (
            <WorkoutDayCard
              id={todayWorkout.id}
              workoutPlanId={todayWorkout.workoutPlanId}
              name={todayWorkout.name}
              weekDay={todayWorkout.weekDay}
              estimatedDurationInSeconds={
                todayWorkout.estimatedDurationInSeconds
              }
              exercisesCount={todayWorkout.exercisesCount}
              coverImageUrl={todayWorkout.coverImageUrl}
            />
          ) : (
            <div className="flex h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/40 p-6 text-center">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Dumbbell className="h-5 w-5" />
              </div>
              <p className="font-heading text-base font-semibold">
                Dia de descanso
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Nenhum treino programado para hoje. Aproveite para recuperar!
              </p>
            </div>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  );
};

export default HomePage;