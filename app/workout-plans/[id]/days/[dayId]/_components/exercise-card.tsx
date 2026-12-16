"use client";

import { useQueryState, parseAsBoolean, parseAsString } from "nuqs";
import { HelpCircle, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ExerciseCardProps {
  name: string;
  sets: number;
  reps: number;
  restTimeInSeconds: number;
}

export const ExerciseCard = ({
  name,
  sets,
  reps,
  restTimeInSeconds,
}: ExerciseCardProps) => {
  const [, setChatOpen] = useQueryState(
    "chat_open",
    parseAsBoolean.withDefault(false)
  );
  const [, setInitialMessage] = useQueryState(
    "chat_initial_message",
    parseAsString
  );

  const handleAskAi = () => {
    setInitialMessage(`Como executar o exercício ${name} corretamente?`);
    setChatOpen(true);
  };

  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-card p-4 shadow-xs">
      <div className="flex flex-col gap-2">
        <h3 className="font-heading text-base font-bold tracking-tight">
          {name}
        </h3>
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="rounded-md bg-muted px-2.5 py-0.5 text-[11px] font-semibold uppercase text-muted-foreground"
          >
            {sets} SÉRIES
          </Badge>
          <Badge
            variant="secondary"
            className="rounded-md bg-muted px-2.5 py-0.5 text-[11px] font-semibold uppercase text-muted-foreground"
          >
            {reps} REPS
          </Badge>
          <Badge
            variant="secondary"
            className="flex items-center gap-1 rounded-md bg-muted px-2.5 py-0.5 text-[11px] font-semibold uppercase text-muted-foreground"
          >
            <Zap className="h-3 w-3" />
            {restTimeInSeconds}S
          </Badge>
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleAskAi}
        className="cursor-pointer rounded-full text-muted-foreground hover:text-foreground"
      >
        <HelpCircle className="h-5 w-5" />
      </Button>
    </div>
  );
};
