"use client";

import { useEffect, useState } from "react";
import { useQueryState, parseAsBoolean, parseAsString } from "nuqs";
import {
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Weight,
  X,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ExerciseCardProps {
  name: string;
  sets: number;
  reps: number;
  restTimeInSeconds: number;
}

const getLoadStorageKey = (exerciseName: string): string => {
  const slug = exerciseName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `train-ai:load:${slug}`;
};

const formatCountdown = (seconds: number): string => {
  const safeSeconds = Math.max(0, seconds);
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const playFinishBeep = () => {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const offsets = [0, 0.25, 0.5];
    offsets.forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = ctx.currentTime + offset;
      const endTime = startTime + 0.16;

      osc.type = "sine";
      osc.frequency.setValueAtTime(880, startTime);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, endTime);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(endTime);
    });

    window.setTimeout(() => {
      void ctx.close();
    }, 900);
  } catch {}
};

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

  const [loadKg, setLoadKg] = useState("");
  const [isTimerOpen, setIsTimerOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(restTimeInSeconds);

  const storageKey = getLoadStorageKey(name);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved !== null) {
        setLoadKg(saved);
      }
    } catch {}
  }, [storageKey]);

  useEffect(() => {
    if (!isTimerOpen || !isRunning) return;

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId);
          setIsRunning(false);
          playFinishBeep();
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            navigator.vibrate(200);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isTimerOpen, isRunning]);

  const handleLoadChange = (rawValue: string) => {
    const sanitized = rawValue.replace(/[^0-9.,]/g, "");
    setLoadKg(sanitized);

    try {
      const trimmed = sanitized.trim();
      if (trimmed) {
        window.localStorage.setItem(storageKey, trimmed);
      } else {
        window.localStorage.removeItem(storageKey);
      }
    } catch {}
  };

  const handleAskAi = () => {
    setInitialMessage(`Como executar o exercício ${name} corretamente?`);
    setChatOpen(true);
  };

  const handleStartRest = () => {
    if (restTimeInSeconds <= 0) return;
    setSecondsLeft(restTimeInSeconds);
    setIsTimerOpen(true);
    setIsRunning(true);
  };

  const handleTogglePause = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(restTimeInSeconds);
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => !prev);
  };

  const handleAddSeconds = () => {
    setSecondsLeft((prev) => prev + 15);
    setIsRunning(true);
  };

  const handleReset = () => {
    setSecondsLeft(restTimeInSeconds);
    setIsRunning(false);
  };

  const handleCloseTimer = () => {
    setIsRunning(false);
    setIsTimerOpen(false);
    setSecondsLeft(restTimeInSeconds);
  };

  const isFinished = isTimerOpen && secondsLeft === 0;

  return (
    <>
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card p-4 shadow-xs">
        <div className="flex min-w-0 flex-col gap-2">
          <h3 className="font-heading text-base font-bold tracking-tight">
            {name}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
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
            <button
              type="button"
              onClick={handleStartRest}
              title="Iniciar cronômetro de descanso"
              className="flex cursor-pointer items-center gap-1 rounded-md bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-primary transition-colors hover:bg-primary/20 active:scale-95"
            >
              <Zap className="h-3 w-3" />
              {restTimeInSeconds}S
            </button>

            <label className="flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold uppercase text-muted-foreground focus-within:ring-1 focus-within:ring-primary">
              <Weight className="h-3 w-3 shrink-0" />
              <input
                type="text"
                inputMode="decimal"
                maxLength={5}
                value={loadKg}
                onChange={(event) => handleLoadChange(event.target.value)}
                placeholder="--"
                aria-label={`Carga em kg para ${name}`}
                className="w-9 bg-transparent text-center text-[11px] font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <span>KG</span>
            </label>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleAskAi}
          className="shrink-0 cursor-pointer rounded-full text-muted-foreground hover:text-foreground"
        >
          <HelpCircle className="h-5 w-5" />
        </Button>
      </div>

      {isTimerOpen && (
        <div className="fixed bottom-24 left-1/2 z-40 w-[calc(100%-2.5rem)] max-w-102 -translate-x-1/2 rounded-2xl border border-border bg-card p-4 shadow-2xl">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  isFinished
                    ? "bg-emerald-500/15 text-emerald-500"
                    : "bg-primary/10 text-primary"
                }`}
              >
                <Timer className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-muted-foreground">
                  {isFinished ? "Descanso concluído!" : name}
                </p>
                <p className="font-heading text-2xl font-bold tabular-nums tracking-tight">
                  {formatCountdown(secondsLeft)}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleAddSeconds}
                className="cursor-pointer rounded-full bg-muted px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted/80"
              >
                +15s
              </button>

              <Button
                type="button"
                size="icon"
                onClick={handleTogglePause}
                className="h-9 w-9 cursor-pointer rounded-full bg-primary text-background shadow-xs hover:bg-primary/90"
              >
                {isRunning ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>

              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={handleReset}
                className="h-9 w-9 cursor-pointer rounded-full text-muted-foreground"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>

              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={handleCloseTimer}
                className="h-9 w-9 cursor-pointer rounded-full text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
