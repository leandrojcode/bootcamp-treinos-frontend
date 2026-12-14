import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import dayjs from "dayjs";
import { authClient } from "@/app/_lib/auth-client";
import { GoogleSignInButton } from "./_components/google-sign-in-button";

const AuthPage = async () => {
  const { data: session } = await authClient.getSession({
    fetchOptions: {
      headers: await headers(),
    },
  });

  if (session?.user) {
    redirect("/");
  }

  const currentYear = dayjs().year();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-foreground text-background shadow-2xl">
      <div className="relative flex h-[56dvh] w-full flex-col items-center pt-12">
        <Image
          src="/login-bg.jpg"
          alt="Atleta treinando"
          width={800}
          height={800}
          priority
          className="absolute inset-0 h-full w-full object-cover object-top opacity-60"
        />
        <div className="absolute inset-0 bg-linear-to-b from-foreground/80 via-transparent to-foreground/95" />

        <h1 className="relative z-10 font-heading text-4xl font-black italic tracking-tight text-background uppercase">
          TRAIN<span className="text-primary brightness-125">.AI</span>
        </h1>
      </div>

      <section className="relative z-10 -mt-8 flex flex-1 flex-col items-center justify-between rounded-t-[2rem] bg-primary px-6 pt-10 pb-8 text-center text-background shadow-2xl">
        <div className="my-auto flex flex-col items-center">
          <h2 className="mb-8 max-w-xs font-heading text-2xl font-bold leading-snug tracking-tight text-background">
            Transforme sua rotina com treinos feitos para você.
          </h2>

          <GoogleSignInButton />
        </div>

        <footer className="mt-8 text-xs text-background/80">
          ©{currentYear} Copyright TRAIN.AI. Todos os direitos reservados
        </footer>
      </section>
    </main>
  );
};

export default AuthPage;
