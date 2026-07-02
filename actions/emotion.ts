"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { EMOTION_COLORS } from "@/lib/constants";

export async function createEmotion(formData: FormData) {
  const name = formData.get("name") as string;
  const slug = name.toLowerCase().replace(/\s+/g, "-");
  const color = (formData.get("color") as string) || EMOTION_COLORS[slug] || "#a855f7";

  await db.emotion.create({ data: { name, slug, color } });
  revalidatePath("/admin/emotions");
}

export async function getEmotionsAdmin() {
  try {
    return await db.emotion.findMany({ orderBy: { name: "asc" } });
  } catch {
    return [];
  }
}

export async function deleteEmotion(id: string) {
  await db.emotion.delete({ where: { id } });
  revalidatePath("/admin/emotions");
}
