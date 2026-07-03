"use client";

import { useState } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SituationInputProps {
  onSubmit: (query: string) => void;
  loading?: boolean;
  className?: string;
}

export function SituationInput({ onSubmit, loading = false, className }: SituationInputProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = () => {
    const q = query.trim();
    if (!q || loading) return;
    onSubmit(q);
  };

  return (
    <div className={cn(className)}>
      <div className="mx-auto flex max-w-3xl items-end gap-3">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="Describe what's happening..."
          rows={1}
          className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:border-white/40 focus:outline-none backdrop-blur-sm"
        />
        <button
          onClick={handleSubmit}
          disabled={!query.trim() || loading}
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white transition-colors hover:bg-purple-500 disabled:opacity-40"
          aria-label="Send"
        >
          {loading ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-4" />}
        </button>
      </div>
    </div>
  );
}
