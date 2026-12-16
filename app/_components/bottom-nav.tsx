import Link from "next/link";
import dayjs from "dayjs";
import { BarChart2, Calendar, Home, User } from "lucide-react";
import { getHomeData } from "@/app/_lib/api/fetch-generated";
import { OpenChatButton } from "./open-chat-button";

interface BottomNavProps {
  activePage?: "home" | "calendar" | "stats" | "profile";
}

export const BottomNav = async ({ activePage = "home" }: BottomNavProps) => {
  const today = dayjs().format("YYYY-MM-DD");
  const response = await getHomeData(today);
  const activePlanId =
    response.status === 200 ? response.data.activeWorkoutPlanId : null;

  const calendarHref = activePlanId
    ? `/workout-plans/${activePlanId}`
    : "/";

  return (
    <nav className="fixed bottom-0 left-1/2 z-50 flex w-full max-w-md -translate-x-1/2 items-center justify-around rounded-t-3xl border-t border-border bg-background px-6 py-3 shadow-lg">
      <Link
        href="/"
        className={`flex flex-col items-center justify-center p-2 transition-colors ${
          activePage === "home"
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <Home className="h-6 w-6" />
      </Link>

      <Link
        href={calendarHref}
        className={`flex flex-col items-center justify-center p-2 transition-colors ${
          activePage === "calendar"
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <Calendar className="h-6 w-6" />
      </Link>

      <OpenChatButton />

      <Link
        href="/stats"
        className={`flex flex-col items-center justify-center p-2 transition-colors ${
          activePage === "stats"
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <BarChart2 className="h-6 w-6" />
      </Link>

      <Link
        href="/profile"
        className={`flex flex-col items-center justify-center p-2 transition-colors ${
          activePage === "profile"
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <User className="h-6 w-6" />
      </Link>
    </nav>
  );
};
