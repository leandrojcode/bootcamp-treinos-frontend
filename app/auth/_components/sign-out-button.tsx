"use client";

import { Button } from "@/components/ui/button";
import { authClient } from "@/app/_lib/auth-client";

export const SignOutButton = () => {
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
    <Button
      type="button"
      variant="destructive"
      onClick={handleSignOut}
      className="cursor-pointer"
    >
      Sair da conta
    </Button>
  );
};

