"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Download,
  Share2,
  Heart,
  Link2,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/glass-card";
import { useFavorites } from "@/hooks/use-user-features";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { MemeTemplate } from "@/types";

interface MemeCardProps {
  meme: MemeTemplate;
  variant?: "default" | "featured";
  index?: number;
}

export function MemeCard({ meme, variant = "default", index = 0 }: MemeCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const favorited = isFavorite(meme.id);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * 10, y: -x * 10 });
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(meme.imageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${meme.title.replace(/\s+/g, "-").toLowerCase()}.jpg`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Meme downloaded!");
    } catch {
      toast.error("Failed to download");
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(
      `${window.location.origin}/results?meme=${meme.id}`
    );
    toast.success("Link copied!");
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: meme.title,
        text: meme.description,
        url: `${window.location.origin}/results?meme=${meme.id}`,
      });
    } else {
      handleCopyLink();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
      }}
      className="transition-transform duration-200"
    >
      <GlassCard
        className={cn(
          "group overflow-hidden p-0",
          variant === "featured" && "ring-2 ring-purple-500/50"
        )}
      >
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={meme.imageUrl}
            alt={meme.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {variant === "featured" && (
            <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-purple-600 px-2 py-1 text-xs font-medium text-white">
              <Star className="size-3 fill-current" />
              Top Match
            </div>
          )}
          <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <div className="flex w-full gap-1 p-3">
              <Button size="icon" variant="secondary" className="size-8" onClick={handleDownload}>
                <Download className="size-3.5" />
              </Button>
              <Button size="icon" variant="secondary" className="size-8" onClick={handleCopyLink}>
                <Link2 className="size-3.5" />
              </Button>
              <Button
                size="icon"
                variant="secondary"
                className="size-8"
                onClick={() => {
                  toggleFavorite(meme.id);
                  toast.success(favorited ? "Removed from favorites" : "Added to favorites");
                }}
              >
                <Heart className={cn("size-3.5", favorited && "fill-red-500 text-red-500")} />
              </Button>
              <Button size="icon" variant="secondary" className="size-8" onClick={handleShare}>
                <Share2 className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
        <div className="space-y-2 p-4">
          <h3 className="font-semibold leading-tight">{meme.title}</h3>
          {meme.actor && (
            <p className="text-sm text-muted-foreground">{meme.actor.name}</p>
          )}
          <div className="flex flex-wrap gap-1">
            {meme.emotions?.slice(0, 3).map((emotion) => (
              <Badge
                key={emotion.id}
                variant="secondary"
                className="text-xs"
                style={{ borderColor: emotion.color || undefined }}
              >
                {emotion.name}
              </Badge>
            ))}
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}
