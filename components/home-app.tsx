"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { toast } from "sonner";
import { SituationInput } from "@/components/situation-input";
import { HeroTitle } from "@/components/hero-title";
import { MemeReveal } from "@/components/meme-reveal";
import { getMemeCaptions, searchMemes } from "@/actions/search";
import { getRelatedMemes } from "@/lib/related-memes";
import type { SearchResult } from "@/types";

const Balatro = dynamic(() => import("@/components/Balatro"), { ssr: false });

export function HomeApp() {
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [retaking, setRetaking] = useState(false);
  const [memeIndex, setMemeIndex] = useState(0);
  const [caption, setCaption] = useState<string[]>([]);
  const [captionAlternates, setCaptionAlternates] = useState<string[][]>([]);

  const relatedMemes = useMemo(
    () => (results ? getRelatedMemes(results) : []),
    [results]
  );

  const currentMeme = relatedMemes[memeIndex] ?? results?.topMatch ?? null;

  const handleSearch = async (query: string) => {
    setLoading(true);
    try {
      const data = await searchMemes(query);
      if (!data?.topMatch) {
        toast.error("No memes found — try describing the vibe differently");
        setResults(null);
        return;
      }
      setResults(data);
      setMemeIndex(0);
      setCaption(data.caption ?? ["here's the apt one", "for your situation."]);
      setCaptionAlternates(data.captionAlternates ?? []);
    } catch {
      toast.error("Search failed — please try again");
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRetake = useCallback(async () => {
    if (!results || relatedMemes.length <= 1) return;

    const nextIndex = (memeIndex + 1) % relatedMemes.length;
    const nextMeme = relatedMemes[nextIndex];

    setRetaking(true);
    try {
      const captions = await getMemeCaptions(
        results.query,
        nextMeme,
        results.extractedEmotions
      );
      setMemeIndex(nextIndex);
      setCaption(captions.primary);
      setCaptionAlternates(captions.alternates);
    } catch {
      toast.error("Couldn't load another meme — try again");
    } finally {
      setRetaking(false);
    }
  }, [results, relatedMemes, memeIndex]);

  useEffect(() => {
    if (!results) {
      setMemeIndex(0);
      setCaption([]);
      setCaptionAlternates([]);
    }
  }, [results]);

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden">
      <div className="absolute inset-0">
        <Balatro isRotate={false} mouseInteraction={true} pixelFilter={700} />
      </div>

      <AnimatePresence>
        {!results && <HeroTitle key="hero" />}
      </AnimatePresence>

      {results && (
        <button
          onClick={() => setResults(null)}
          className="absolute top-4 right-4 z-30 flex size-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-black/60"
          aria-label="Clear results"
        >
          <X className="size-4" />
        </button>
      )}

      <div className="relative z-20 flex min-h-0 flex-1 flex-col justify-end">
        <AnimatePresence mode="wait">
          {currentMeme && results && (
            <motion.div
              key={`${results.query}-${currentMeme.id}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.25 }}
              className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-4 py-6"
            >
              <MemeReveal
                meme={currentMeme}
                query={results.query}
                caption={caption}
                captionAlternates={captionAlternates}
                onRetake={handleRetake}
                hasMoreMemes={relatedMemes.length > 1}
                retaking={retaking}
                retakeIndex={memeIndex}
                retakeTotal={relatedMemes.length}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="shrink-0 px-4 pb-8">
          <div className="mx-auto w-full max-w-2xl">
            <SituationInput
              onSubmit={handleSearch}
              loading={loading}
              className="border-0 bg-transparent backdrop-blur-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
