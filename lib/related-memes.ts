import type { MemeTemplate, SearchResult } from "@/types";

export function getRelatedMemes(results: SearchResult): MemeTemplate[] {
  const all = [
    results.topMatch,
    ...results.similarReactions,
    ...results.savageReactions,
    ...results.funnyAlternatives,
  ].filter((m): m is MemeTemplate => m !== null);

  return all.filter((meme, i, arr) => arr.findIndex((m) => m.id === meme.id) === i);
}
