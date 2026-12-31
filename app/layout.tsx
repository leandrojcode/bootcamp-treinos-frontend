import type { Metadata } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Chat } from "@/app/_components/chat";
import { ThemeProvider } from "@/app/_components/theme-provider";
import "./globals.css";
import { Suspense } from "react"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-heading",
});

export const metadata: Metadata = {
  title: "TRAIN.AI",
  description: "Transforme sua rotina com treinos feitos para você.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${jakarta.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <Suspense fallback={null}>
      <NuqsAdapter>
      {children}
      <Chat />
      </NuqsAdapter>
      </Suspense>
      </ThemeProvider>
      </body>
    </html>
  );
}
