import Image from "next/image";
import { Dumbbell } from "lucide-react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import dayjs from "dayjs";
import { authClient } from "@/app/_lib/auth-client";
import { getHomeData } from "@/app/_lib/api/fetch-generated";
import { Button } from "@/components/ui/button";
import { BottomNav } from "@/app/_components/bottom-nav";
import { ConsistencyTracker } from "@/app/_components/consistency-tracker";
import { WorkoutDayCard } from "@/app/_components/workout-day-card";
import { getUserTrainData } from "@/app/_lib/api/fetch-generated";

const HomePage = async () => {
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


  const today = dayjs().format("YYYY-MM-DD");
  const response = await getHomeData(today);

  const homeData = response.status === 200 ? response.data : null;
  const firstName = session.user.name.split(" ")[0];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background pb-24 shadow-2xl">
      <header className="relative flex h-72 w-full flex-col justify-between overflow-hidden rounded-b-[2rem] bg-foreground p-6 text-background">
      <Image
  src="/home-bg.jpg"
  alt="Banner de treino"
  fill
  priority
  className="object-cover object-center opacity-55"
/>
        <div className="absolute inset-0 bg-linear-to-t from-foreground/95 via-foreground/30 to-foreground/60" />

        <div className="relative z-10">
        <span className="font-heading text-2xl font-black italic tracking-tight uppercase">
  TRAIN<span className="text-primary brightness-125">.AI</span>
</span>
        </div>

        <div className="relative z-10 flex items-end justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight">
              Olá, {firstName}
            </h1>
            <p className="text-sm text-background/80">Bora treinar hoje?</p>
          </div>

          <Button
            size="sm"
            className="rounded-full px-5 font-semibold shadow-md"
          >
            Bora!
          </Button>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-6 px-5 pt-6">
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold tracking-tight">
              Consistência
            </h2>
            <button
              type="button"
              className="text-xs font-medium text-primary hover:underline"
            >
              Ver histórico
            </button>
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
            <button
              type="button"
              className="text-xs font-medium text-primary hover:underline"
            >
              Ver treinos
            </button>
          </div>

          {homeData?.todayWorkoutDay && !homeData.todayWorkoutDay.isRest ? (
            <WorkoutDayCard
              id={homeData.todayWorkoutDay.id}
              workoutPlanId={homeData.todayWorkoutDay.workoutPlanId}
              name={homeData.todayWorkoutDay.name}
              weekDay={homeData.todayWorkoutDay.weekDay}
              estimatedDurationInSeconds={
                homeData.todayWorkoutDay.estimatedDurationInSeconds
              }
              exercisesCount={homeData.todayWorkoutDay.exercisesCount}
              coverImageUrl={homeData.todayWorkoutDay.coverImageUrl}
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