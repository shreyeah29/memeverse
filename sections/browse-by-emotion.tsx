"use client";

import { motion } from "framer-motion";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { GlassCard } from "@/components/glass-card";
import { EMOTION_COLORS } from "@/lib/constants";
import Link from "next/link";

interface Emotion {
  id: string;
  name: string;
  slug: string;
  color?: string | null;
}

interface BrowseByEmotionProps {
  emotions: Emotion[];
}

export function BrowseByEmotion({ emotions }: BrowseByEmotionProps) {
  const ref = useScrollReveal<HTMLDivElement>({ stagger: 0.06 });

  return (
    <section id="emotions" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Browse by Emotion
          </h2>
          <p className="mt-3 text-muted-foreground">
            Find the perfect reaction for every mood
          </p>
        </div>

        <div ref={ref} className="flex flex-wrap justify-center gap-3">
          {emotions.map((emotion) => {
            const color = emotion.color || EMOTION_COLORS[emotion.slug] || "#a855f7";
            return (
              <Link key={emotion.id} href={`/results?q=${encodeURIComponent(emotion.name + " reaction meme")}`}>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <GlassCard className="cursor-pointer px-6 py-3" hover>
                    <div className="flex items-center gap-2">
                      <div
                        className="size-3 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="font-medium capitalize">{emotion.name}</span>
                    </div>
                  </GlassCard>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
