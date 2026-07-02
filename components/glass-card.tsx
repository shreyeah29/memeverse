"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function GlassCard({ children, className, hover = true }: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl",
        "shadow-[0_8px_32px_rgba(0,0,0,0.12)]",
        hover && "transition-all duration-300 hover:border-purple-500/30 hover:bg-white/10 hover:shadow-[0_8px_32px_rgba(168,85,247,0.15)]",
        className
      )}
    >
      {children}
    </div>
  );
}
