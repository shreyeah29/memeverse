"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Download, RefreshCw, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Bangers } from "next/font/google";
import type { MemeTemplate } from "@/types";

const bangers = Bangers({
  weight: "400",
  subsets: ["latin"],
});

interface MemeRevealProps {
  meme: MemeTemplate;
  query: string;
  caption: string[];
  captionAlternates?: string[][];
  onRetake?: () => void;
  hasMoreMemes?: boolean;
  retaking?: boolean;
  retakeIndex?: number;
  retakeTotal?: number;
}

function useMemeActions(meme: MemeTemplate) {
  const handleDownload = async () => {
    try {
      const response = await fetch(meme.imageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `meme-${meme.id}.jpg`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Saved to your device");
    } catch {
      toast.error("Couldn't download");
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: "Meme", url: meme.imageUrl });
      } else {
        await navigator.clipboard.writeText(meme.imageUrl);
        toast.success("Link copied");
      }
    } catch {
      // user cancelled
    }
  };

  return { handleDownload, handleShare };
}

function TypeLine({ text, delay }: { text: string; delay: number }) {
  return (
    <motion.span
      initial={{ opacity: 0, x: 20, filter: "blur(4px)" }}
      animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
      transition={{ delay, duration: 0.35, ease: "easeOut" }}
      className="hero-title block leading-[0.95]"
    >
      {text.split("").map((char, i) => (
        <motion.span
          key={`${text}-${i}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + i * 0.018, duration: 0.05 }}
        >
          {char}
        </motion.span>
      ))}
    </motion.span>
  );
}

export function MemeReveal({
  meme,
  query,
  caption,
  captionAlternates = [],
  onRetake,
  hasMoreMemes = false,
  retaking = false,
  retakeIndex = 0,
  retakeTotal = 1,
}: MemeRevealProps) {
  const { handleDownload, handleShare } = useMemeActions(meme);
  const allCaptions = useMemo(
    () => [caption, ...captionAlternates].filter((c) => c?.length >= 2),
    [caption, captionAlternates]
  );
  const [captionIndex, setCaptionIndex] = useState(0);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    setCaptionIndex(0);
    setAnimKey((k) => k + 1);
  }, [query, meme.id, caption]);

  const currentCaption = allCaptions[captionIndex % allCaptions.length] ?? caption;

  const cycleCaption = useCallback(() => {
    if (allCaptions.length <= 1) return;
    setCaptionIndex((i) => (i + 1) % allCaptions.length);
    setAnimKey((k) => k + 1);
  }, [allCaptions.length]);

  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8 md:gap-12">
      <div className="flex w-full max-w-sm shrink-0 flex-col items-center gap-3">
        <motion.div
          key={`meme-${meme.id}-${animKey}`}
          initial={{ opacity: 0, scale: 0.92, rotate: -1 }}
          animate={{ opacity: retaking ? 0.6 : 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="group relative w-full overflow-hidden rounded-2xl shadow-2xl shadow-black/40"
        >
          <div className="relative aspect-square w-full">
            <Image
              src={meme.imageUrl}
              alt=""
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              sizes="(max-width: 640px) 80vw, 320px"
              priority
              unoptimized
            />
          </div>

          <div className="absolute right-3 bottom-3 flex gap-2 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
            <button
              onClick={handleDownload}
              className="flex size-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
              aria-label="Download"
            >
              <Download className="size-4" />
            </button>
            <button
              onClick={handleShare}
              className="flex size-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
              aria-label="Share"
            >
              <Share2 className="size-4" />
            </button>
          </div>
        </motion.div>

        {hasMoreMemes && onRetake && (
          <button
            type="button"
            onClick={onRetake}
            disabled={retaking}
            className="flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-all hover:border-white/40 hover:bg-black/60 disabled:opacity-50"
          >
            <RefreshCw className={`size-4 ${retaking ? "animate-spin" : ""}`} />
            {retaking ? "finding another..." : "retake"}
            {!retaking && retakeTotal > 1 && (
              <span className="text-white/40">
                {(retakeIndex % retakeTotal) + 1}/{retakeTotal}
              </span>
            )}
          </button>
        )}
      </div>

      <div className={`${bangers.className} max-w-md text-center sm:text-left`}>
        <button
          type="button"
          onClick={cycleCaption}
          disabled={allCaptions.length <= 1}
          className="group/caption text-left transition-transform active:scale-[0.98] disabled:cursor-default"
          aria-label="Show another caption"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`caption-${animKey}-${captionIndex}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
            >
              <TypeLine text={currentCaption[0]} delay={0.1} />
              <TypeLine text={currentCaption[1]} delay={0.35} />
            </motion.div>
          </AnimatePresence>

          {allCaptions.length > 1 && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-4 flex items-center justify-center gap-1.5 text-base font-normal tracking-normal text-white/50 transition-colors group-hover/caption:text-white/80 sm:justify-start"
            >
              tap text for another line
            </motion.span>
          )}
        </button>
      </div>
    </div>
  );
}
