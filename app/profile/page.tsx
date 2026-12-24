import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { BicepsFlexed, Ruler, Target, User, Weight } from "lucide-react";
import { authClient } from "@/app/_lib/auth-client";
import { getUserTrainData } from "@/app/_lib/api/fetch-generated";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BottomNav } from "@/app/_components/bottom-nav";
import { ProfileSignOutButton } from "./_components/profile-sign-out-button";
import dayjs from "dayjs";
import { getHomeData } from "@/app/_lib/api/fetch-generated";
import { ThemeToggle } from "@/app/_components/theme-toggle";

const ProfilePage = async () => {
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


  const response = await getUserTrainData();
  const trainData = response.status === 200 ? response.data : null;

  const weightInKg = trainData?.weightInGrams
    ? (trainData.weightInGrams / 1000).toFixed(1)
    : "--";
  const heightInCm = trainData?.heightInCentimeters ?? "--";
  const bodyFat =
    trainData?.bodyFatPercentage !== undefined &&
    trainData?.bodyFatPercentage !== null
      ? `${trainData.bodyFatPercentage}%`
      : "--";
  const age = trainData?.age ?? "--";

  const userInitials = session.user.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background pb-28 shadow-2xl">
            <header className="flex items-center justify-between px-5 pt-6 pb-4">
        <span className="font-heading text-2xl font-black italic tracking-tight uppercase">
          TRAIN<span className="text-primary">.AI</span>
        </span>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 flex-col gap-5 px-5">
        <section className="flex items-center gap-3.5">
          <Avatar className="h-14 w-14 border border-border">
            <AvatarImage
              src={session.user.image ?? undefined}
              alt={session.user.name}
            />
            <AvatarFallback className="font-heading font-bold">
              {userInitials}
            </AvatarFallback>
          </Avatar>

          <div>
            <h1 className="font-heading text-lg font-bold tracking-tight">
              {session.user.name}
            </h1>
            <p className="text-xs text-muted-foreground">Plano Básico</p>
          </div>
        </section>

        <section className="relative flex h-28 w-full flex-col justify-between overflow-hidden rounded-2xl bg-zinc-950 p-4 text-white shadow-md">
          <Image
            src="/profile-goal.jpg"
            alt="Objetivo de treino"
            fill
            sizes="100vw"
            className="object-cover object-right opacity-55"
          />
          <div className="absolute inset-0 bg-linear-to-r from-zinc-950 via-zinc-950/85 to-transparent" />

          <div className="relative z-10">
            <Badge
              variant="secondary"
              className="gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-white backdrop-blur-md hover:bg-white/20"
            >
              <Target className="h-3 w-3" />
              OBJETIVO
            </Badge>
          </div>

          <p className="relative z-10 font-heading text-lg font-bold tracking-tight">
            Hipertrofia &amp; Força
          </p>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <div className="flex flex-col items-center justify-center rounded-2xl bg-muted/60 p-5 text-center">
            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Weight className="h-4 w-4" />
            </div>
            <span className="font-heading text-2xl font-bold tracking-tight">
              {weightInKg}
            </span>
            <span className="mt-0.5 text-[11px] font-medium uppercase text-muted-foreground">
              KG
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl bg-muted/60 p-5 text-center">
            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Ruler className="h-4 w-4" />
            </div>
            <span className="font-heading text-2xl font-bold tracking-tight">
              {heightInCm}
            </span>
            <span className="mt-0.5 text-[11px] font-medium uppercase text-muted-foreground">
              CM
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl bg-muted/60 p-5 text-center">
            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <BicepsFlexed className="h-4 w-4" />
            </div>
            <span className="font-heading text-2xl font-bold tracking-tight">
              {bodyFat}
            </span>
            <span className="mt-0.5 text-[11px] font-medium uppercase text-muted-foreground">
              GC
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl bg-muted/60 p-5 text-center">
            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <User className="h-4 w-4" />
            </div>
            <span className="font-heading text-2xl font-bold tracking-tight">
              {age}
            </span>
            <span className="mt-0.5 text-[11px] font-medium uppercase text-muted-foreground">
              ANOS
            </span>
          </div>
        </section>

        <ProfileSignOutButton />
      </main>

      <BottomNav activePage="profile" />
    </div>
  );
};

export default ProfilePage;
