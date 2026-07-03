"use server";

import { semanticSearch } from "@/lib/search";
import { generateMemeCaptions } from "@/lib/meme-caption";
import { db } from "@/lib/db";
import type { MemeTemplate } from "@/types";

export async function searchMemes(query: string, sessionId?: string) {
  if (!query.trim()) {
    return null;
  }

  const results = await semanticSearch(query);

  if (results.topMatch) {
    const captions = await generateMemeCaptions(
      query,
      results.topMatch,
      results.extractedEmotions
    );
    results.caption = captions.primary;
    results.captionAlternates = captions.alternates;
  }

  try {
    if (sessionId) {
      await db.searchHistory.create({
        data: { sessionId, query },
      });
    }
  } catch {
    // DB not available, continue with mock results
  }

  return results;
}

export async function getMemeCaptions(
  query: string,
  meme: MemeTemplate,
  emotions: string[]
) {
  return generateMemeCaptions(query, meme, emotions);
}

export async function incrementViewCount(memeId: string) {
  try {
    await db.memeTemplate.update({
      where: { id: memeId },
      data: { viewCount: { increment: 1 } },
    });
  } catch {
    // ignore
  }
}
