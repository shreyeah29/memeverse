import { db } from "./db";
import { generateEmbedding, extractEmotionsFromQuery } from "./embeddings";
import type { MemeTemplate, SearchResult } from "@/types";
import { PERSONAL_MEMES } from "./personal-memes";

export async function semanticSearch(query: string): Promise<SearchResult> {
  const extractedEmotions = await extractEmotionsFromQuery(query);

  try {
    const queryEmbedding = await generateEmbedding(query);
    const embeddingStr = `[${queryEmbedding.join(",")}]`;

    const results = await db.$queryRaw<
      Array<{
        id: string;
        title: string;
        description: string;
        imageUrl: string;
        cloudinaryId: string | null;
        language: string;
        viewCount: number;
        favoriteCount: number;
        similarity: number;
        actorName: string | null;
        movieTitle: string | null;
      }>
    >`
      SELECT
        m.id,
        m.title,
        m.description,
        m."imageUrl",
        m."cloudinaryId",
        m.language,
        m."viewCount",
        m."favoriteCount",
        1 - (m."descriptionEmbedding" <=> ${embeddingStr}::vector) as similarity,
        a.name as "actorName",
        mv.title as "movieTitle"
      FROM "MemeTemplate" m
      LEFT JOIN "Actor" a ON m."actorId" = a.id
      LEFT JOIN "Movie" mv ON m."movieId" = mv.id
      WHERE m."descriptionEmbedding" IS NOT NULL
        AND m.status = 'approved'
      ORDER BY m."descriptionEmbedding" <=> ${embeddingStr}::vector
      LIMIT 12
    `;

    const memes: MemeTemplate[] = results.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      imageUrl: r.imageUrl,
      cloudinaryId: r.cloudinaryId,
      language: r.language,
      viewCount: r.viewCount,
      favoriteCount: r.favoriteCount,
      similarity: r.similarity,
      actor: r.actorName ? { id: "", name: r.actorName } : null,
      movie: r.movieTitle ? { id: "", title: r.movieTitle } : null,
    }));

    return categorizeResults(query, memes, extractedEmotions);
  } catch {
    return mockSemanticSearch(query, extractedEmotions);
  }
}

function mockSemanticSearch(query: string, extractedEmotions: string[]): SearchResult {
  const queryWords = query.toLowerCase().split(/\s+/);
  const scored = PERSONAL_MEMES.map((meme) => {
    const situations = meme.situations || [];
    const text = `${meme.title} ${meme.description} ${situations.join(" ")} ${meme.tags?.map((t) => t.name).join(" ")} ${meme.emotions?.map((e) => e.name).join(" ")}`.toLowerCase();
    let score = 0;
    queryWords.forEach((word) => {
      if (text.includes(word)) score += 1;
    });
    meme.emotions?.forEach((e) => {
      if (extractedEmotions.includes(e.slug)) score += 2;
    });
    return { ...meme, similarity: score / (queryWords.length + 2) };
  });

  scored.sort((a, b) => (b.similarity || 0) - (a.similarity || 0));
  return categorizeResults(query, scored, extractedEmotions);
}

function categorizeResults(
  query: string,
  memes: MemeTemplate[],
  extractedEmotions: string[]
): SearchResult {
  const savage = memes.filter((m) =>
    m.emotions?.some((e) => e.slug === "savage" || e.slug === "angry")
  );
  const funny = memes.filter((m) =>
    m.emotions?.some((e) => e.slug === "funny" || e.slug === "happy")
  );

  return {
    query,
    topMatch: memes[0] || null,
    similarReactions: memes.slice(1, 5),
    savageReactions: savage.length > 0 ? savage.slice(0, 4) : memes.slice(5, 9),
    funnyAlternatives: funny.length > 0 ? funny.slice(0, 4) : memes.slice(9, 12),
    extractedEmotions,
  };
}

export async function getTrendingMemes(limit = 8): Promise<MemeTemplate[]> {
  try {
    return await db.memeTemplate.findMany({
      where: { status: "approved" },
      take: limit,
      orderBy: { viewCount: "desc" },
      include: { actor: true, movie: true, emotions: true, tags: true },
    });
  } catch {
    return PERSONAL_MEMES.slice(0, limit);
  }
}

export async function getActorsWithCount() {
  try {
    return await db.actor.findMany({
      include: { _count: { select: { memes: true } } },
      orderBy: { name: "asc" },
    });
  } catch {
    const actors = new Map<string, number>();
    PERSONAL_MEMES.forEach((m) => {
      if (m.actor) {
        actors.set(m.actor.name, (actors.get(m.actor.name) || 0) + 1);
      }
    });
    return Array.from(actors.entries()).map(([name, count]) => ({
      id: name,
      name,
      imageUrl: null,
      _count: { memes: count },
    }));
  }
}

export async function getEmotions() {
  try {
    return await db.emotion.findMany({ orderBy: { name: "asc" } });
  } catch {
    const emotions = new Map<string, { id: string; name: string; slug: string; color?: string | null }>();
    PERSONAL_MEMES.forEach((m) => {
      m.emotions?.forEach((e) => emotions.set(e.slug, e));
    });
    return Array.from(emotions.values());
  }
}
