"use client";

import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useQueryState, parseAsBoolean, parseAsString } from "nuqs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { Streamdown } from "streamdown";
import { ArrowUp, Dumbbell, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Input } from "@/components/ui/input";


const chatFormSchema = z.object({
  message: z.string().min(1),
});

type ChatFormValues = z.infer<typeof chatFormSchema>;

interface ChatProps {
  isOnboarding?: boolean;
}

const SUGGESTED_MESSAGES = [
  "Monte meu plano de treino",
  "Alterar plano de treino",
  "Mudar objetivo",
];

export const Chat = ({ isOnboarding = false }: ChatProps) => {
  const [chatOpen, setChatOpen] = useQueryState(
    "chat_open",
    parseAsBoolean.withDefault(false)
  );
  const [initialMessage, setInitialMessage] = useQueryState(
    "chat_initial_message",
    parseAsString
  );

  const isExerciseHelp = Boolean(initialMessage);
  const sentForMessageRef = useRef<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  const { messages, sendMessage, setMessages, status } = useChat({
    id: isExerciseHelp ? "exercise-help-chat" : "main-coach-chat",
    transport: new DefaultChatTransport({
      api: `${process.env.NEXT_PUBLIC_API_URL}/ai`,
      credentials: "include",
    }),
  });

  const form = useForm<ChatFormValues>({
    resolver: zodResolver(chatFormSchema),
    defaultValues: {
      message: "",
    },
  });

  const isLoading = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (
      chatOpen &&
      initialMessage &&
      sentForMessageRef.current !== initialMessage
    ) {
      sentForMessageRef.current = initialMessage;
      setMessages([]);
      sendMessage({ text: initialMessage });
    }
    if (!chatOpen) {
      sentForMessageRef.current = null;
    }
  }, [chatOpen, initialMessage, sendMessage, setMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleClose = () => {
    setChatOpen(false);
    setInitialMessage(null);
  };

  const onSubmit = (values: ChatFormValues) => {
    if (isLoading) return;
    sendMessage({ text: values.message });
    form.reset();
  };

  const handleQuickReply = (text: string) => {
    if (isLoading) return;
    sendMessage({ text });
  };

  if (!isOnboarding && !chatOpen) {
    return null;
  }

  return (
    <div
      className={
        isOnboarding
          ? "flex flex-1 flex-col bg-background"
          : "fixed inset-0 z-50 mx-auto flex h-dvh w-full max-w-md flex-col bg-background shadow-2xl"
      }
    >
      <div className="flex flex-1 flex-col justify-between overflow-hidden bg-background">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              {isExerciseHelp ? (
                <Dumbbell className="h-5 w-5" />
              ) : (
                <Sparkles className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="font-heading text-base font-bold tracking-tight">
                {isExerciseHelp ? "Guia de Execução" : "Coach AI"}
              </h2>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-medium text-primary">Online</span>
              </div>
            </div>
          </div>

          {!isOnboarding && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="cursor-pointer rounded-full"
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
          {isOnboarding ? (
            <>
              <div className="max-w-[85%] self-start rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm text-foreground">
                Bem-vindo ao TRAIN.AI! 🎉
              </div>
              <div className="max-w-[85%] self-start rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed text-foreground">
                Transforme sua rotina com treinos feitos para você. Aqui você
                monta seu plano de treino personalizado, acompanha sua evolução
                com estatísticas detalhadas e conta com uma IA disponível 24h
                para te guiar em cada exercício.
              </div>
              <div className="max-w-[85%] self-start rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed text-foreground">
                Tudo pensado para você alcançar seus objetivos de forma
                inteligente e consistente.
              </div>
              <div className="max-w-[85%] self-start rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm text-foreground">
                Vamos configurar seu perfil?
              </div>
            </>
          ) : (
            !isExerciseHelp && (
              <div className="max-w-[85%] self-start rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed text-foreground">
                Olá! Sou sua IA personal. Como posso ajudar com seu treino hoje?
              </div>
            )
          )}

          {messages.map((msg) => {
            const isUser = msg.role === "user";
            const textContent = msg.parts
              .filter((part) => part.type === "text")
              .map((part) => part.text)
              .join("");

            if (!textContent) return null;

            return (
              <div
                key={msg.id}
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? "self-end rounded-tr-sm bg-primary text-background"
                    : "self-start rounded-tl-sm bg-muted text-foreground"
                }`}
              >
                                                {isUser ? (
                  <span>{textContent}</span>
                ) : (
                  <Streamdown
                    rehypePlugins={[]}
                    components={{
                      a: ({ href, children }) => {
                        const videoMatch = href?.match(
                          /(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/
                        );

                        if (videoMatch && videoMatch[1]) {
                          const videoId = videoMatch[1];
                          const ytHost = ["i", "ytimg", "com"].join(".");
                          const thumbUrl = `https://${ytHost}/vi/${videoId}/hqdefault.jpg`;

                          return (
                            <button
                              type="button"
                              onClick={() => setActiveVideoId(videoId)}
                              className="group relative mt-3 block w-full cursor-pointer overflow-hidden rounded-xl border border-border bg-foreground text-left shadow-sm"
                            >
                              <img
                                src={thumbUrl}
                                alt="Demonstração do exercício"
                                className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <span className="absolute inset-0 flex items-center justify-center bg-foreground/20 transition-colors group-hover:bg-foreground/10">
                                <span className="flex h-11 w-15 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg">
                                  <svg
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    className="ml-0.5 h-6 w-6"
                                  >
                                    <path d="M8 5v14l11-7z" />
                                  </svg>
                                </span>
                              </span>
                            </button>
                          );
                        }

                        return (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-background shadow-xs transition-opacity hover:opacity-90"
                          >
                            {children}
                          </a>
                        );
                      },
                    }}
                  >
                    {textContent}
                  </Streamdown>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="max-w-[60%] self-start rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-xs text-muted-foreground">
              Coach AI está digitando...
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="flex flex-col gap-3 border-t border-border p-4">
          {isOnboarding && messages.length === 0 && !initialMessage && (
            <div className="flex items-center justify-end pb-1">
              <Button
                type="button"
                onClick={() =>
                  handleQuickReply(
                    "Começar! Quero configurar meu perfil e montar meu plano de treino."
                  )
                }
                className="cursor-pointer rounded-xl px-5 font-semibold text-background"
              >
                Começar!
              </Button>
            </div>
          )}

          {!isOnboarding && !isExerciseHelp && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {SUGGESTED_MESSAGES.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleQuickReply(suggestion)}
                  className="shrink-0 cursor-pointer rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {isExerciseHelp && messages.length > 0 && (
            <div className="flex items-center gap-2 pb-1">
              <button
                type="button"
                disabled={isLoading}
                onClick={() =>
                  handleQuickReply(
                    "Esse vídeo não mostrou bem o exercício. Busque outro vídeo tutorial curto e específico."
                  )
                }
                className="cursor-pointer rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20 disabled:opacity-50"
              >
                Buscar outro vídeo
              </button>
            </div>
          )}



          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex items-center gap-2"
            >
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl>
                      <Input
                        placeholder="Digite sua mensagem"
                        autoComplete="off"
                        className="h-11 rounded-full border-none bg-muted px-4 text-sm focus-visible:ring-1 focus-visible:ring-primary"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                size="icon"
                disabled={isLoading}
                className="h-11 w-11 shrink-0 cursor-pointer rounded-full bg-primary text-background shadow-md"
              >
                <ArrowUp className="h-5 w-5" />
              </Button>
            </form>
            </Form>
        </div>
      </div>

      {activeVideoId && (
        <div
          onClick={() => setActiveVideoId(null)}
          className="fixed inset-0 z-60 mx-auto flex max-w-md items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="font-heading text-sm font-bold">
                Demonstração do exercício
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setActiveVideoId(null)}
                className="h-8 w-8 cursor-pointer rounded-full"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <iframe
              src={`https://${["www", "youtube", "com"].join(".")}/embed/${activeVideoId}?autoplay=1&rel=0`}
              title="Demonstração do exercício"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="aspect-video w-full border-0 bg-black"
            />

            <a
              href={`https://${["www", "youtube", "com"].join(".")}/watch?v=${activeVideoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 text-center text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Não carregou? Abrir no YouTube
            </a>
          </div>
        </div>
      )}
    </div>
  );
};