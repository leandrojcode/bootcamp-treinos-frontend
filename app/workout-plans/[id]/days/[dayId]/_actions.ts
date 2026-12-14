"use server";

import { revalidatePath } from "next/cache";
import {
  startWorkoutSession,
  updateWorkoutSession,
} from "@/app/_lib/api/fetch-generated";

export const startWorkoutSessionAction = async (
  workoutPlanId: string,
  workoutDayId: string
) => {
  const response = await startWorkoutSession(workoutPlanId, workoutDayId);

  if (response.status === 201) {
    revalidatePath(`/workout-plans/${workoutPlanId}/days/${workoutDayId}`);
    revalidatePath("/");
  }

  return response;
};

export const completeWorkoutSessionAction = async (
  workoutPlanId: string,
  workoutDayId: string,
  sessionId: string
) => {
  const response = await updateWorkoutSession(
    workoutPlanId,
    workoutDayId,
    sessionId,
    {
      completedAt: new Date().toISOString(),
    }
  );

  if (response.status === 200) {
    revalidatePath(`/workout-plans/${workoutPlanId}/days/${workoutDayId}`);
    revalidatePath("/");
  }

  return response;
};
