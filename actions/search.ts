"use server";

import { semanticSearch } from "@/lib/search";
import { db } from "@/lib/db";
export async function searchMemes(query: string, sessionId?: string) {
  if (!query.trim()) {
    return null;
  }

  const results = await semanticSearch(query);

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
