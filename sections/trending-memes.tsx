"use client";

import { MemeCard } from "@/components/meme-card";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import type { MemeTemplate } from "@/types";

interface TrendingMemesProps {
  memes: MemeTemplate[];
}

export function TrendingMemes({ memes }: TrendingMemesProps) {
  const ref = useScrollReveal<HTMLDivElement>({ stagger: 0.1 });

  return (
    <section id="trending" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Trending Memes
          </h2>
          <p className="mt-3 text-muted-foreground">
            The most popular meme templates right now
          </p>
        </div>

        <div ref={ref} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {memes.map((meme, i) => (
            <MemeCard key={meme.id} meme={meme} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
