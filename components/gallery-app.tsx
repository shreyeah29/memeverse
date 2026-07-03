"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { SituationInput } from "@/components/situation-input";
import { MemeTile } from "@/components/meme-tile";
import { MemeDelivery } from "@/components/meme-delivery";
import { searchMemes } from "@/actions/search";
import { APP_NAME } from "@/lib/constants";
import type { MemeTemplate, SearchResult } from "@/types";

interface GalleryAppProps {
  initialMemes: MemeTemplate[];
}

export function GalleryApp({ initialMemes }: GalleryAppProps) {
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleSearch = async (query: string) => {
    setLoading(true);
    const data = await searchMemes(query);
    setResults(data);
    setLoading(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const allResultMemes = results
    ? [
        results.topMatch,
        ...results.similarReactions,
        ...results.savageReactions,
        ...results.funnyAlternatives,
      ].filter((m): m is MemeTemplate => m !== null)
    : [];

  const uniqueResults = allResultMemes.filter(
    (meme, i, arr) => arr.findIndex((m) => m.id === meme.id) === i
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-white/5 bg-background/80 px-4 backdrop-blur-xl sm:px-6">
        <button
          onClick={() => setResults(null)}
          className="text-sm font-semibold tracking-tight"
        >
          {APP_NAME}
        </button>
        <div className="flex items-center gap-1">
          {results && (
            <button
              onClick={() => setResults(null)}
              className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
              aria-label="Clear"
            >
              <X className="size-4" />
            </button>
          )}
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 pb-28">
        <AnimatePresence mode="wait">
          {results ? (
            <motion.div
              key="results"
              ref={resultsRef}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="px-4 py-6 sm:px-6"
            >
              <div className="mx-auto max-w-3xl">
                {results.topMatch && <MemeDelivery meme={results.topMatch} />}

                {uniqueResults.length > 1 && (
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-3">
                    {uniqueResults
                      .filter((m) => m.id !== results.topMatch?.id)
                      .map((meme) => (
                        <MemeTile key={meme.id} meme={meme} />
                      ))}
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="gallery"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-4 py-4 sm:px-6"
            >
              <div className="mx-auto max-w-6xl">
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-2">
                  {initialMemes.map((meme) => (
                    <MemeTile key={meme.id} meme={meme} />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <div className="fixed right-0 bottom-0 left-0 z-20">
        <SituationInput onSubmit={handleSearch} loading={loading} />
      </div>
    </div>
  );
}
