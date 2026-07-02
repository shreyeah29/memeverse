"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { SearchBar } from "@/components/search-bar";
import { MemeCard } from "@/components/meme-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { searchMemes } from "@/actions/search";
import { useRecentlyViewed } from "@/hooks/use-user-features";
import type { SearchResult } from "@/types";

function ResultsContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const { addRecent } = useRecentlyViewed();

  useEffect(() => {
    if (!query) {
      setLoading(false);
      return;
    }

    setLoading(true);
    searchMemes(query).then((data) => {
      setResults(data);
      setLoading(false);
      if (data?.topMatch) addRecent(data.topMatch.id);
    });
  }, [query, addRecent]);

  if (!query) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Enter a search query to find memes</p>
        <SearchBar className="max-w-xl" autoFocus />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="aspect-square rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!results) return null;

  return (
    <div className="space-y-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Sparkles className="size-4 text-purple-400" />
          Results for &quot;{results.query}&quot;
        </div>
        {results.extractedEmotions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-muted-foreground">Detected emotions:</span>
            {results.extractedEmotions.map((emotion) => (
              <Badge key={emotion} variant="secondary" className="capitalize">
                {emotion}
              </Badge>
            ))}
          </div>
        )}
      </motion.div>

      {results.topMatch && (
        <section>
          <h2 className="mb-6 text-2xl font-bold">Top Match</h2>
          <div className="max-w-sm">
            <MemeCard meme={results.topMatch} variant="featured" />
          </div>
        </section>
      )}

      {results.similarReactions.length > 0 && (
        <section>
          <h2 className="mb-6 text-2xl font-bold">Similar Reactions</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {results.similarReactions.map((meme, i) => (
              <MemeCard key={meme.id} meme={meme} index={i} />
            ))}
          </div>
        </section>
      )}

      {results.savageReactions.length > 0 && (
        <section>
          <h2 className="mb-6 text-2xl font-bold">Savage Reactions</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {results.savageReactions.map((meme, i) => (
              <MemeCard key={meme.id} meme={meme} index={i} />
            ))}
          </div>
        </section>
      )}

      {results.funnyAlternatives.length > 0 && (
        <section>
          <h2 className="mb-6 text-2xl font-bold">Funny Alternatives</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {results.funnyAlternatives.map((meme, i) => (
              <MemeCard key={meme.id} meme={meme} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ResultsPage() {
  return (
    <main className="min-h-screen pt-16">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>

        <div className="mb-8">
          <Suspense fallback={<Skeleton className="h-14 w-full max-w-2xl rounded-2xl" />}>
            <SearchBar className="max-w-2xl" />
          </Suspense>
        </div>

        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="aspect-square rounded-2xl" />
              ))}
            </div>
          }
        >
          <ResultsContent />
        </Suspense>
      </div>
    </main>
  );
}
