"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { uploadImage } from "@/lib/cloudinary";
import { generateEmbedding } from "@/lib/embeddings";

export async function createMemeTemplate(formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const language = (formData.get("language") as string) || "telugu";
  const actorId = formData.get("actorId") as string;
  const movieId = formData.get("movieId") as string;
  const emotionIds = formData.getAll("emotionIds") as string[];
  const tagIds = formData.getAll("tagIds") as string[];
  const imageBase64 = formData.get("image") as string;

  let imageUrl = "";
  let cloudinaryId = "";

  if (imageBase64) {
    const uploaded = await uploadImage(imageBase64);
    imageUrl = uploaded.url;
    cloudinaryId = uploaded.publicId;
  }

  const descriptionEmbedding = await generateEmbedding(
    `${title}. ${description}`
  );
  const tagsText = tagIds.join(" ");
  const tagsEmbedding = await generateEmbedding(tagsText || description);

  const meme = await db.memeTemplate.create({
    data: {
      title,
      description,
      imageUrl,
      cloudinaryId,
      language,
      actorId: actorId || undefined,
      movieId: movieId || undefined,
      emotions: emotionIds.length
        ? { connect: emotionIds.map((id) => ({ id })) }
        : undefined,
      tags: tagIds.length
        ? { connect: tagIds.map((id) => ({ id })) }
        : undefined,
    },
  });

  await db.$executeRaw`
    UPDATE "MemeTemplate"
    SET "descriptionEmbedding" = ${`[${descriptionEmbedding.join(",")}]`}::vector,
        "tagsEmbedding" = ${`[${tagsEmbedding.join(",")}]`}::vector
    WHERE id = ${meme.id}
  `;

  revalidatePath("/admin");
  revalidatePath("/");
}

export async function updateMemeTemplate(id: string, formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const language = formData.get("language") as string;

  await db.memeTemplate.update({
    where: { id },
    data: { title, description, language },
  });

  const descriptionEmbedding = await generateEmbedding(
    `${title}. ${description}`
  );

  await db.$executeRaw`
    UPDATE "MemeTemplate"
    SET "descriptionEmbedding" = ${`[${descriptionEmbedding.join(",")}]`}::vector
    WHERE id = ${id}
  `;

  revalidatePath("/admin");
}

export async function deleteMemeTemplate(id: string) {
  const meme = await db.memeTemplate.findUnique({ where: { id } });
  if (meme?.cloudinaryId) {
    const { deleteImage } = await import("@/lib/cloudinary");
    await deleteImage(meme.cloudinaryId);
  }

  await db.memeTemplate.delete({ where: { id } });
  revalidatePath("/admin");
}

export async function deleteMemeTemplateAction(formData: FormData) {
  const id = formData.get("id") as string;
  await deleteMemeTemplate(id);
}

export async function getMemeTemplates() {
  try {
    return await db.memeTemplate.findMany({
      include: { actor: true, movie: true, emotions: true, tags: true },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}
