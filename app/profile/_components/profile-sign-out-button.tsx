"use client";

import { useState } from "react";
import { LogOut, Trash2 } from "lucide-react";
import { authClient } from "@/app/_lib/auth-client";

export const ProfileSignOutButton = () => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          window.location.href = "/auth";
        },
      },
    });
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Tem certeza que deseja excluir sua conta? Todos os seus treinos e dados serão apagados permanentemente."
    );

    if (!confirmed) return;

    setIsDeleting(true);
    await authClient.deleteUser({
      fetchOptions: {
        onSuccess: () => {
          window.location.href = "/auth";
        },
        onError: () => {
          setIsDeleting(false);
        },
      },
    });
  };

  return (
    <div className="mt-2 flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleSignOut}
        className="flex cursor-pointer items-center justify-center gap-2 py-2.5 text-sm font-semibold text-destructive transition-opacity hover:opacity-80"
      >
        <span>Sair da conta</span>
        <LogOut className="h-4 w-4" />
      </button>

      <button
        type="button"
        disabled={isDeleting}
        onClick={handleDeleteAccount}
        className="flex cursor-pointer items-center justify-center gap-1.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-destructive disabled:opacity-50"
      >
        <Trash2 className="h-3.5 w-3.5" />
        <span>{isDeleting ? "Excluindo conta..." : "Excluir conta"}</span>
      </button>
    </div>
  );
};
