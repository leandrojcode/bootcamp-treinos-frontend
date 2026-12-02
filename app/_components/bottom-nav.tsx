import Link from "next/link";
import { BarChart2, Calendar, Home, Sparkles, User } from "lucide-react";

export const BottomNav = () => {
  return (
    <nav className="fixed bottom-0 left-1/2 z-50 flex w-full max-w-md -translate-x-1/2 items-center justify-around rounded-t-3xl border-t border-border bg-background px-6 py-3 shadow-lg">
      <Link
        href="/"
        className="flex flex-col items-center justify-center p-2 text-foreground transition-colors"
      >
        <Home className="h-6 w-6" />
      </Link>

      <button
        type="button"
        className="flex flex-col items-center justify-center p-2 text-muted-foreground transition-colors hover:text-foreground"
      >
        <Calendar className="h-6 w-6" />
      </button>

      <button
        type="button"
        className="flex h-13 w-13 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform active:scale-95"
      >
        <Sparkles className="h-6 w-6" />
      </button>

      <button
        type="button"
        className="flex flex-col items-center justify-center p-2 text-muted-foreground transition-colors hover:text-foreground"
      >
        <BarChart2 className="h-6 w-6" />
      </button>

      <button
        type="button"
        className="flex flex-col items-center justify-center p-2 text-muted-foreground transition-colors hover:text-foreground"
      >
        <User className="h-6 w-6" />
      </button>
    </nav>
  );
};
