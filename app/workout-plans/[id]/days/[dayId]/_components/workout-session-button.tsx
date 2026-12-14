"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { startWorkoutSessionAction } from "../_actions";

interface WorkoutSessionButtonProps {
  workoutPlanId: string;
  workoutDayId: string;
  hasCompletedSession: boolean;
  inProgressSessionId?: string;
}

export const WorkoutSessionButton = ({
  workoutPlanId,
  workoutDayId,
  hasCompletedSession,
  inProgressSessionId,
}: WorkoutSessionButtonProps) => {
  const [isPending, startTransition] = useTransition();

  const handleStartWorkout = () => {
    startTransition(async () => {
      await startWorkoutSessionAction(workoutPlanId, workoutDayId);
    });
  };

  if (hasCompletedSession) {
    return (
      <Button
        type="button"
        variant="ghost"
        disabled
        className="h-12 w-full rounded-full font-semibold text-muted-foreground"
      >
        Concluído!
      </Button>
    );
  }

  if (inProgressSessionId) {
    return (
      <Button
        type="button"
        variant="outline"
        className="h-12 w-full cursor-pointer rounded-full font-semibold"
      >
        Marcar como concluído
      </Button>
    );
  }

  return (
    <Button
      type="button"
      disabled={isPending}
      onClick={handleStartWorkout}
      className="h-12 w-full cursor-pointer rounded-full font-semibold shadow-md"
    >
      {isPending ? "Iniciando..." : "Iniciar treino"}
    </Button>
  );
};
