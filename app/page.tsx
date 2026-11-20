import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authClient } from "@/app/_lib/auth-client";
import { SignOutButton } from "./auth/_components/sign-out-button";

const HomePage = async () => {
  const { data: session } = await authClient.getSession({
    fetchOptions: {
      headers: await headers(),
    },
  });

  if (!session) {
    redirect("/auth");
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-2xl font-bold">
        Bem-vindo ao TRAIN.AI, {session.user.name}!
      </h1>
      <SignOutButton />
    </main>
  );
};

export default HomePage;

