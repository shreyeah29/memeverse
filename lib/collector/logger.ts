import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export async function logJob(
  jobId: string,
  message: string,
  level: "info" | "warn" | "error" = "info",
  metadata?: Record<string, unknown>
): Promise<void> {
  await db.collectionLog.create({
    data: {
      jobId,
      level,
      message,
      metadata: metadata as Prisma.InputJsonValue | undefined,
    },
  });
}

export async function updateJobStats(jobId: string): Promise<void> {
  const items = await db.collectedMeme.groupBy({
    by: ["status"],
    where: { jobId },
    _count: true,
  });

  const count = (status: string) =>
    items.find((i) => i.status === status)?._count ?? 0;

  await db.collectionJob.update({
    where: { id: jobId },
    data: {
      imagesDiscovered: items.reduce((sum, i) => sum + i._count, 0),
      imagesDownloaded: count("downloaded") + count("analyzing") + count("analyzed") + count("pending_review") + count("approved"),
      duplicatesRemoved: count("duplicate"),
      imagesAnalyzed: count("analyzed") + count("pending_review") + count("approved"),
      imagesFailed: count("failed"),
      awaitingReview: count("pending_review"),
    },
  });
}
