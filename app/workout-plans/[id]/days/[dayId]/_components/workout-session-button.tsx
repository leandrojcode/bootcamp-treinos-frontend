"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  completeWorkoutSessionAction,
  startWorkoutSessionAction,
} from "../_actions";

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

  const handleCompleteWorkout = () => {
    if (!inProgressSessionId) return;

    startTransition(async () => {
      await completeWorkoutSessionAction(
        workoutPlanId,
        workoutDayId,
        inProgressSessionId
      );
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
        disabled={isPending}
        onClick={handleCompleteWorkout}
        className="h-12 w-full cursor-pointer rounded-full font-semibold"
      >
        {isPending ? "Concluindo..." : "Marcar como concluído"}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      disabled={isPending}
      onClick={handleStartWorkout}
      className="h-12 w-full cursor-pointer rounded-full bg-indigo-600 font-semibold text-white! shadow-md hover:bg-indigo-500"
    >
      {isPending ? "Iniciando..." : "Iniciar treino"}
    </Button>
  );
}

