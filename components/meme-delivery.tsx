"use client";

import Image from "next/image";
import { Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import type { MemeTemplate } from "@/types";

interface MemeDeliveryProps {
  meme: MemeTemplate;
}

function useMemeActions(meme: MemeTemplate) {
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
      // user cancelled
    }
  };

  return { handleDownload, handleShare };
}

export function MemeDelivery({ meme }: MemeDeliveryProps) {
  const { handleDownload, handleShare } = useMemeActions(meme);

  return (
    <div className="overflow-hidden rounded-xl bg-zinc-900">
      <div className="relative aspect-[4/3] w-full sm:aspect-video">
        <Image
          src={meme.imageUrl}
          alt={meme.title}
          fill
          className="object-contain"
          sizes="100vw"
          priority
        />
      </div>
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <p className="truncate text-sm font-medium">{meme.title}</p>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={handleDownload}
            className="flex size-9 items-center justify-center rounded-lg bg-zinc-800 text-foreground transition-colors hover:bg-zinc-700"
            aria-label="Download"
          >
            <Download className="size-4" />
          </button>
          <button
            onClick={handleShare}
            className="flex size-9 items-center justify-center rounded-lg bg-zinc-800 text-foreground transition-colors hover:bg-zinc-700"
            aria-label="Share"
          >
            <Share2 className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
