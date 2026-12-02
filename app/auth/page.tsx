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
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-between overflow-hidden bg-foreground text-background shadow-2xl">
      <div className="relative h-[55vh] w-full flex flex-col items-center pt-12">
        <Image
          src="/login-bg.jpg"
          alt="Atleta treinando"
          width={800}
          height={800}
          priority
          className="absolute inset-0 h-full w-full object-cover object-top opacity-60"
        />
        <div className="absolute inset-0 bg-linear-to-b from-foreground/80 via-transparent to-foreground/90" />

        <h1 className="relative z-10 font-heading text-4xl font-black italic tracking-tight uppercase">
          TRAIN<span className="text-primary">.AI</span>
        </h1>
      </div>

      <section className="relative z-10 -mt-8 flex flex-1 flex-col items-center justify-center rounded-t-[2rem] bg-primary px-6 pt-10 pb-8 text-center text-primary-foreground shadow-2xl">
        <h2 className="mb-8 max-w-xs font-heading text-2xl font-bold leading-snug tracking-tight">
          Transforme sua rotina com treinos feitos para você.
        </h2>

        <GoogleSignInButton />

        <footer className="mt-10 text-xs text-primary-foreground/75">
          ©{currentYear} Copyright TRAIN.AI. Todos os direitos reservados
        </footer>
      </section>
    </main>
  );
};

export default AuthPage;

