"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { generateEmbedding } from "@/lib/embeddings";

function slugify(text: string): string {
  return text.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

async function upsertActor(name: string | null) {
  if (!name) return null;
  return db.actor.upsert({
    where: { name },
    update: {},
    create: { name },
  });
}

async function upsertMovie(title: string | null) {
  if (!title) return null;
  return db.movie.upsert({
    where: { title },
    update: {},
    create: { title },
  });
}

async function connectEmotions(emotionNames: string[]) {
  const emotions = [];
  for (const name of emotionNames) {
    const slug = slugify(name);
    const emotion = await db.emotion.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    });
    emotions.push(emotion);
  }
  return emotions;
}

async function connectTags(tagNames: string[]) {
  const tags = [];
  for (const name of tagNames) {
    const slug = slugify(name);
    const tag = await db.tag.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    });
    tags.push(tag);
  }
  return tags;
}

export async function approveCollectedMeme(
  collectedId: string,
  overrides?: {
    actorName?: string;
    movieName?: string;
    description?: string;
    emotions?: string[];
    situations?: string[];
    tags?: string[];
    title?: string;
  }
) {
  const item = await db.collectedMeme.findUnique({ where: { id: collectedId } });
  if (!item) throw new Error("Collected meme not found");
  if (item.status !== "pending_review") throw new Error("Item is not pending review");

  const actorName = overrides?.actorName ?? item.actorName;
  const movieName = overrides?.movieName ?? item.movieName;
  const description = overrides?.description ?? item.description ?? "";
  const emotions = overrides?.emotions ?? item.emotions;
  const situations = overrides?.situations ?? item.situations;
  const tags = overrides?.tags ?? item.tags;
  const title = overrides?.title ?? (description.slice(0, 80) || "Telugu Meme");

  const actor = await upsertActor(actorName);
  const movie = await upsertMovie(movieName);
  const emotionRecords = await connectEmotions(emotions);
  const tagRecords = await connectTags(tags);

  const meme = await db.memeTemplate.create({
    data: {
      title,
      description,
      imageUrl: item.imageUrl || "",
      cloudinaryId: item.cloudinaryId,
      imageHash: item.imageHash,
      language: "telugu",
      situations,
      confidenceScore: item.confidenceScore,
      sourceUrl: item.sourceUrl,
      status: "approved",
      actorId: actor?.id,
      movieId: movie?.id,
      emotions: { connect: emotionRecords.map((e) => ({ id: e.id })) },
      tags: { connect: tagRecords.map((t) => ({ id: t.id })) },
    },
  });

  try {
    const descriptionEmbedding = await generateEmbedding(`${title}. ${description}`);
    const tagsEmbedding = await generateEmbedding(tags.join(" ") || description);

    await db.$executeRaw`
      UPDATE "MemeTemplate"
      SET "descriptionEmbedding" = ${`[${descriptionEmbedding.join(",")}]`}::vector,
          "tagsEmbedding" = ${`[${tagsEmbedding.join(",")}]`}::vector
      WHERE id = ${meme.id}
    `;
  } catch {
    // embeddings optional without DB vector support
  }

  await db.collectedMeme.update({
    where: { id: collectedId },
    data: { status: "approved", memeTemplateId: meme.id },
  });

  revalidatePath("/admin/review");
  revalidatePath("/");
  return meme;
}

export async function rejectCollectedMeme(collectedId: string, reason?: string) {
  await db.collectedMeme.update({
    where: { id: collectedId },
    data: {
      status: "rejected",
      errorMessage: reason || "Rejected by reviewer",
    },
  });
  revalidatePath("/admin/review");
}

export async function bulkApproveCollectedMemes(ids: string[]) {
  const results = [];
  for (const id of ids) {
    try {
      const meme = await approveCollectedMeme(id);
      results.push({ id, success: true, memeId: meme.id });
    } catch (error) {
      results.push({
        id,
        success: false,
        error: error instanceof Error ? error.message : "Failed",
      });
    }
  }
  return results;
}

export async function updateCollectedMemeMetadata(
  collectedId: string,
  data: {
    actorName?: string;
    movieName?: string;
    description?: string;
    emotions?: string[];
    situations?: string[];
    tags?: string[];
  }
) {
  await db.collectedMeme.update({
    where: { id: collectedId },
    data,
  });
  revalidatePath("/admin/review");
}

export async function getPendingReviewMemes(page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    db.collectedMeme.findMany({
      where: { status: "pending_review" },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: { job: { select: { source: true, id: true } } },
    }),
    db.collectedMeme.count({ where: { status: "pending_review" } }),
  ]);

  return { items, total, page, totalPages: Math.ceil(total / limit) };
}
