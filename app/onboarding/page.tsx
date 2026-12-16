import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { authClient } from "@/app/_lib/auth-client";
import { buttonVariants } from "@/components/ui/button";
import { Chat } from "@/app/_components/chat";

const OnboardingPage = async () => {
  const { data: session } = await authClient.getSession({
    fetchOptions: {
      headers: await headers(),
    },
  });

  if (!session?.user) {
    redirect("/auth");
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background shadow-2xl">
      <header className="flex items-center justify-between border-b border-border px-5 py-4">
        <span className="font-heading text-xl font-black italic tracking-tight uppercase">
          TRAIN<span className="text-primary">.AI</span>
        </span>

        <Link
          href="/"
          className={buttonVariants({
            size: "sm",
            className: "flex items-center gap-1.5 rounded-full font-semibold",
          })}
        >
          <span>Acessar TRAIN.AI</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <Chat isOnboarding />
    </div>
  );
};

export default OnboardingPage;
