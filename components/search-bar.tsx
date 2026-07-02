"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { MagneticButton } from "@/components/magnetic-button";
import { useSearchHistory } from "@/hooks/use-user-features";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  className?: string;
  size?: "default" | "large";
  placeholder?: string;
  autoFocus?: boolean;
}

const EXAMPLE_QUERIES = [
  "My friend said he'll come in 5 minutes and it's been 2 hours",
  "My manager scheduled a meeting at 6 PM on Friday",
  "When someone takes credit for your work",
];

export function SearchBar({
  className,
  size = "default",
  placeholder = "Describe your situation...",
  autoFocus = false,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const router = useRouter();
  const { history, addToHistory } = useSearchHistory();

  const handleSearch = (searchQuery?: string) => {
    const q = (searchQuery || query).trim();
    if (!q) return;
    addToHistory(q);
    router.push(`/results?q=${encodeURIComponent(q)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div className={cn("relative w-full", className)}>
      <div
        className={cn(
          "relative flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-2 backdrop-blur-xl",
          "shadow-[0_8px_32px_rgba(0,0,0,0.2)] transition-all duration-300",
          "focus-within:border-purple-500/50 focus-within:shadow-[0_8px_32px_rgba(168,85,247,0.2)]",
          size === "large" && "p-3"
        )}
      >
        <Search className={cn("ml-2 shrink-0 text-muted-foreground", size === "large" ? "size-5" : "size-4")} />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className={cn(
            "border-0 bg-transparent shadow-none focus-visible:ring-0",
            size === "large" ? "text-lg" : "text-base"
          )}
        />
        <MagneticButton
          onClick={() => handleSearch()}
          className="shrink-0 rounded-xl bg-purple-600 hover:bg-purple-700"
          size={size === "large" ? "lg" : "default"}
        >
          <Sparkles className="size-4" />
          <span className="hidden sm:inline">Find Memes</span>
        </MagneticButton>
      </div>

      {showSuggestions && (history.length > 0 || EXAMPLE_QUERIES.length > 0) && (
        <div className="absolute top-full z-50 mt-2 w-full rounded-xl border border-white/10 bg-background/95 p-2 backdrop-blur-xl">
          {history.length > 0 && (
            <div className="mb-2">
              <p className="px-3 py-1 text-xs font-medium text-muted-foreground">Recent</p>
              {history.slice(0, 3).map((item) => (
                <button
                  key={item}
                  onClick={() => handleSearch(item)}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/5"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
          <div>
            <p className="px-3 py-1 text-xs font-medium text-muted-foreground">Try these</p>
            {EXAMPLE_QUERIES.map((item) => (
              <button
                key={item}
                onClick={() => handleSearch(item)}
                className="w-full rounded-lg px-3 py-2 text-left text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
