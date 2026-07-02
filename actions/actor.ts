"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export async function createActor(formData: FormData) {
  const name = formData.get("name") as string;
  const imageUrl = formData.get("imageUrl") as string;

  await db.actor.create({
    data: { name, imageUrl: imageUrl || undefined },
  });

  revalidatePath("/admin/actors");
}

export async function getActors() {
  try {
    return await db.actor.findMany({ orderBy: { name: "asc" } });
  } catch {
    return [];
  }
}

export async function deleteActor(id: string) {
  await db.actor.delete({ where: { id } });
  revalidatePath("/admin/actors");
}
