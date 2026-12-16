"use client";

import { LogOut } from "lucide-react";
import { authClient } from "@/app/_lib/auth-client";

export const ProfileSignOutButton = () => {
  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          window.location.href = "/auth";
        },
      },
    });
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="mx-auto mt-2 flex cursor-pointer items-center justify-center gap-2 py-3 text-sm font-semibold text-destructive transition-opacity hover:opacity-80"
    >
      <span>Sair da conta</span>
      <LogOut className="h-4 w-4" />
    </button>
  );
};
