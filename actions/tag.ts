"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export async function createTag(formData: FormData) {
  const name = formData.get("name") as string;
  const slug = name.toLowerCase().replace(/\s+/g, "-");

  await db.tag.create({ data: { name, slug } });
  revalidatePath("/admin/tags");
}

export async function getTags() {
  try {
    return await db.tag.findMany({ orderBy: { name: "asc" } });
  } catch {
    return [];
  }
}

export async function deleteTag(id: string) {
  await db.tag.delete({ where: { id } });
  revalidatePath("/admin/tags");
}
