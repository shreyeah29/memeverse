"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export async function createMovie(formData: FormData) {
  const title = formData.get("title") as string;
  const year = parseInt(formData.get("year") as string) || undefined;

  await db.movie.create({ data: { title, year } });
  revalidatePath("/admin/movies");
}

export async function getMovies() {
  try {
    return await db.movie.findMany({ orderBy: { title: "asc" } });
  } catch {
    return [];
  }
}

export async function deleteMovie(id: string) {
  await db.movie.delete({ where: { id } });
  revalidatePath("/admin/movies");
}
