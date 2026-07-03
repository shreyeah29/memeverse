"use client";

import Image from "next/image";
import { Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { MemeTemplate } from "@/types";

interface MemeTileProps {
  meme: MemeTemplate;
  className?: string;
}

export function MemeTile({ meme, className }: MemeTileProps) {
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
      toast.success("Saved to your device");
    } catch {
      toast.error("Couldn't download");
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: meme.title, text: meme.description });
      } else {
        await navigator.clipboard.writeText(meme.imageUrl);
        toast.success("Image link copied");
      }
    } catch {
      // user cancelled share
    }
  };

  return (
    <div
      className={cn(
        "group relative aspect-square overflow-hidden rounded-lg bg-zinc-900",
        className
      )}
    >
      <Image
        src={meme.imageUrl}
        alt={meme.title}
        fill
        className="object-cover"
        sizes="25vw"
      />

      <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/40" />

      <div className="absolute inset-x-0 bottom-0 translate-y-full p-3 transition-transform group-hover:translate-y-0">
        <p className="mb-2 truncate text-sm font-medium text-white">{meme.title}</p>
        <div className="flex gap-2">
          <button
            onClick={handleDownload}
            className="flex size-8 items-center justify-center rounded-md bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
            aria-label="Download"
          >
            <Download className="size-3.5" />
          </button>
          <button
            onClick={handleShare}
            className="flex size-8 items-center justify-center rounded-md bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
            aria-label="Share"
          >
            <Share2 className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
