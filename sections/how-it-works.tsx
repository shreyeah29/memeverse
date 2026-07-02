"use client";

import { MessageSquare, Brain, Sparkles } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { GlassCard } from "@/components/glass-card";
import { HOW_IT_WORKS_STEPS } from "@/lib/constants";

const ICONS = { MessageSquare, Brain, Sparkles };

export function HowItWorks() {
  const ref = useScrollReveal<HTMLDivElement>({ stagger: 0.15 });

  return (
    <section id="how-it-works" className="bg-muted/30 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-3 text-muted-foreground">
            Three simple steps to find your perfect meme
          </p>
        </div>

        <div ref={ref} className="grid gap-8 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((step) => {
            const Icon = ICONS[step.icon as keyof typeof ICONS];
            return (
              <GlassCard key={step.step} className="relative text-center">
                <span className="absolute -top-3 left-6 rounded-full bg-purple-600 px-3 py-0.5 text-xs font-bold text-white">
                  {step.step}
                </span>
                <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-purple-500/10">
                  <Icon className="size-7 text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.description}
                </p>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
