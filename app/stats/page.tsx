import { headers } from "next/headers";
import { redirect } from "next/navigation";
import dayjs from "dayjs";
import { CheckCircle2, Flame, Hourglass, Percent } from "lucide-react";
import { authClient } from "@/app/_lib/auth-client";
import { getStats } from "@/app/_lib/api/fetch-generated";
import { BottomNav } from "@/app/_components/bottom-nav";
import { ConsistencyHeatmap } from "./_components/consistency-heatmap";
import { getHomeData } from "@/app/_lib/api/fetch-generated";
import { getUserTrainData } from "@/app/_lib/api/fetch-generated";

const formatTotalTime = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return `${hours}h${String(minutes).padStart(2, "0")}m`;
};

const StatsPage = async () => {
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


  const from = dayjs().subtract(2, "month").startOf("month").format("YYYY-MM-DD");
  const to = dayjs().endOf("month").format("YYYY-MM-DD");

  const response = await getStats({ from, to });
  const stats = response.status === 200 ? response.data : null;

  const workoutStreak = stats?.workoutStreak ?? 0;
  const completedWorkoutsCount = stats?.completedWorkoutsCount ?? 0;
  const conclusionRatePercent = Math.round((stats?.conclusionRate ?? 0) * 100);
  const formattedTotalTime = formatTotalTime(stats?.totalTimeInSeconds ?? 0);

  const hasActiveStreak = workoutStreak > 0;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background pb-28 shadow-2xl">
      <header className="px-5 pt-6 pb-4">
        <span className="font-heading text-2xl font-black italic tracking-tight uppercase">
          TRAIN<span className="text-primary">.AI</span>
        </span>
      </header>

      <main className="flex flex-1 flex-col gap-6 px-5">
        <section
          className={`relative flex flex-col items-center justify-center overflow-hidden rounded-3xl px-6 py-10 text-center text-background shadow-lg ${
            hasActiveStreak
              ? "bg-linear-to-br from-chart-1 via-destructive to-foreground"
              : "bg-linear-to-br from-muted-foreground via-foreground/90 to-foreground"
          }`}
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-background/15 backdrop-blur-xs">
            <Flame
              className={`h-6 w-6 ${
                hasActiveStreak
                  ? "fill-chart-1 text-background"
                  : "fill-background text-background"
              }`}
            />
          </div>

          <h1 className="font-heading text-4xl font-extrabold tracking-tight">
            {workoutStreak} {workoutStreak === 1 ? "dia" : "dias"}
          </h1>
          <p className="mt-1 text-sm font-medium text-background/80">
            Sequência Atual
          </p>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-lg font-bold tracking-tight">
            Consistência
          </h2>
          <ConsistencyHeatmap consistencyByDay={stats?.consistencyByDay ?? {}} />
        </section>

        <section className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col items-center justify-center rounded-2xl bg-muted/60 p-5 text-center">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <span className="font-heading text-2xl font-bold tracking-tight">
                {completedWorkoutsCount}
              </span>
              <span className="mt-0.5 text-xs text-muted-foreground">
                Treinos Feitos
              </span>
            </div>

            <div className="flex flex-col items-center justify-center rounded-2xl bg-muted/60 p-5 text-center">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Percent className="h-4 w-4" />
              </div>
              <span className="font-heading text-2xl font-bold tracking-tight">
                {conclusionRatePercent}%
              </span>
              <span className="mt-0.5 text-xs text-muted-foreground">
                Taxa de conclusão
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl bg-muted/60 p-5 text-center">
            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Hourglass className="h-4 w-4" />
            </div>
            <span className="font-heading text-2xl font-bold tracking-tight">
              {formattedTotalTime}
            </span>
            <span className="mt-0.5 text-xs text-muted-foreground">
              Tempo Total
            </span>
          </div>
        </section>
      </main>

      <BottomNav activePage="stats" />
    </div>
  );
};

export default StatsPage;
