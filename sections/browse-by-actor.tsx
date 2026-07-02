"use client";

import { motion } from "framer-motion";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { GlassCard } from "@/components/glass-card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

interface Actor {
  id: string;
  name: string;
  imageUrl?: string | null;
  _count?: { memes: number };
}

interface BrowseByActorProps {
  actors: Actor[];
}

export function BrowseByActor({ actors }: BrowseByActorProps) {
  const ref = useScrollReveal<HTMLDivElement>({ stagger: 0.08 });

  return (
    <section id="actors" className="bg-muted/30 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Browse by Actor
          </h2>
          <p className="mt-3 text-muted-foreground">
            Find memes from your favorite Telugu comedians
          </p>
        </div>

        <div ref={ref} className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {actors.map((actor, i) => (
            <Link key={actor.id} href={`/results?q=${encodeURIComponent(actor.name)}`}>
              <GlassCard className="group cursor-pointer text-center">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-2xl font-bold text-purple-400">
                    {actor.name.charAt(0)}
                  </div>
                  <h3 className="font-semibold group-hover:text-purple-400 transition-colors">
                    {actor.name}
                  </h3>
                  <Badge variant="secondary" className="mt-2">
                    {actor._count?.memes || 0} memes
                  </Badge>
                </motion.div>
              </GlassCard>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
