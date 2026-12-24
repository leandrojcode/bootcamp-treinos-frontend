import Image from "next/image";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { authClient } from "@/app/_lib/auth-client";
import { getWorkoutPlan } from "@/app/_lib/api/fetch-generated";
import { Badge } from "@/components/ui/badge";
import { BottomNav } from "@/app/_components/bottom-nav";
import { WorkoutDayCard } from "@/app/_components/workout-day-card";
import { RestDayCard } from "./_components/rest-day-card";
import dayjs from "dayjs";
import { getHomeData } from "@/app/_lib/api/fetch-generated";
import { getUserTrainData } from "@/app/_lib/api/fetch-generated";

interface WorkoutPlanPageProps {
  params: Promise<{
    id: string;
  }>;
}

const WEEK_DAY_ORDER: Record<string, number> = {
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
  SUNDAY: 7,
};

const WorkoutPlanPage = async ({ params }: WorkoutPlanPageProps) => {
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


  const { id } = await params;
  const response = await getWorkoutPlan(id);

  if (response.status !== 200) {
    notFound();
  }

  const workoutPlan = response.data;
  const sortedDays = [...workoutPlan.workoutDays].sort(
    (a, b) => (WEEK_DAY_ORDER[a.weekDay] ?? 99) - (WEEK_DAY_ORDER[b.weekDay] ?? 99)
  );

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background pb-28 shadow-2xl">
            <header className="relative flex h-64 w-full flex-col justify-between overflow-hidden rounded-b-[2rem] bg-zinc-950 p-6 text-white">
        <Image
          src="/plan-banner.jpg"
          alt={workoutPlan.name}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-linear-to-t from-zinc-950/95 via-zinc-950/40 to-zinc-950/60" />

        <div className="relative z-10">
          <span className="font-heading text-2xl font-black italic tracking-tight uppercase">
            TRAIN<span className="text-indigo-400">.AI</span>
          </span>
        </div>

        <div className="relative z-10 flex flex-col items-start gap-2">
          <Badge className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
            {workoutPlan.name}
          </Badge>
          <h1 className="font-heading text-3xl font-bold tracking-tight">
            Plano de Treino
          </h1>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-4 px-5 pt-6">
        {sortedDays.map((day) =>
          day.isRest ? (
            <RestDayCard key={day.id} weekDay={day.weekDay} />
          ) : (
            <WorkoutDayCard
              key={day.id}
              id={day.id}
              workoutPlanId={workoutPlan.id}
              name={day.name}
              weekDay={day.weekDay}
              estimatedDurationInSeconds={day.estimatedDurationInSeconds}
              exercisesCount={day.exercisesCount}
              coverImageUrl={day.coverImageUrl}
            />
          )
        )}
      </main>

      <BottomNav activePage="calendar" />
    </div>
  );
};

export default WorkoutPlanPage;
