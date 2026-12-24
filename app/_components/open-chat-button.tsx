"use client";

import { useQueryState, parseAsBoolean } from "nuqs";
import { Sparkles } from "lucide-react";

export const OpenChatButton = () => {
  const [, setChatOpen] = useQueryState(
    "chat_open",
    parseAsBoolean.withDefault(false)
  );

  return (
    <button
  type="button"
  onClick={() => setChatOpen(true)}
  className="flex h-13 w-13 cursor-pointer items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 transition-transform active:scale-95"
>
  <Sparkles className="h-6 w-6 text-white" />
</button>
  );
};