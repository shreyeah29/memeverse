"use client";

import { Navbar } from "@/components/navbar";
import { MemeCard } from "@/components/meme-card";
import { useFavorites } from "@/hooks/use-user-features";
import { MOCK_MEMES } from "@/lib/mock-data";
import { Heart } from "lucide-react";

export default function FavoritesPage() {
  const { favorites } = useFavorites();
  const favoriteMemes = MOCK_MEMES.filter((m) => favorites.includes(m.id));

  return (
    <main className="min-h-screen pt-16">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex items-center gap-3">
          <Heart className="size-6 text-red-500" />
          <h1 className="text-3xl font-bold">Your Favorites</h1>
        </div>

        {favoriteMemes.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 text-center">
            <Heart className="size-12 text-muted-foreground/30" />
            <p className="text-muted-foreground">
              No favorites yet. Start saving memes you love!
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {favoriteMemes.map((meme, i) => (
              <MemeCard key={meme.id} meme={meme} index={i} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
