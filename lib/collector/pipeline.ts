import PQueue from "p-queue";
import { db } from "@/lib/db";
import { uploadImage } from "@/lib/cloudinary";
import { generateEmbedding } from "@/lib/embeddings";
import { discoverImages } from "./discovery";
import {
  downloadImage,
  computeImageHash,
  isDuplicate,
  cleanupTempFile,
  cleanupJobTempDir,
  ensureTempDir,
} from "./image";
import { readLocalImage } from "./sources/zip";
import { analyzeImageWithVision } from "./vision";
import { logJob, updateJobStats } from "./logger";
import type { CollectionSource } from "@prisma/client";
import type { SourceConfig } from "@/types/collector";

const DOWNLOAD_CONCURRENCY = 3;
const ANALYSIS_CONCURRENCY = 2;

export async function processCollectionJob(jobId: string): Promise<void> {
  const job = await db.collectionJob.findUnique({ where: { id: jobId } });
  if (!job) throw new Error(`Job ${jobId} not found`);

  if (job.status === "running") {
    await logJob(jobId, "Job already running, skipping", "warn");
    return;
  }

  await db.collectionJob.update({
    where: { id: jobId },
    data: { status: "running", startedAt: new Date(), errorMessage: null },
  });

  await ensureTempDir();
  await logJob(jobId, `Started collection from ${job.source}`);

  try {
    const config = job.sourceConfig as SourceConfig;
    const discovered = await discoverImages(job.source, config, jobId);

    await logJob(jobId, `Discovered ${discovered.length} images`, "info", {
      count: discovered.length,
    });

    for (const img of discovered) {
      await db.collectedMeme.create({
        data: {
          jobId,
          sourceUrl: img.sourceUrl,
          status: "discovered",
        },
      });
    }

    await updateJobStats(jobId);

    const items = await db.collectedMeme.findMany({
      where: { jobId, status: "discovered" },
    });

    const downloadQueue = new PQueue({ concurrency: DOWNLOAD_CONCURRENCY });

    await Promise.all(
      items.map((item) =>
        downloadQueue.add(() => processDownload(item.id, jobId))
      )
    );

    const downloaded = await db.collectedMeme.findMany({
      where: { jobId, status: "downloaded" },
    });

    const analysisQueue = new PQueue({ concurrency: ANALYSIS_CONCURRENCY });

    await Promise.all(
      downloaded.map((item) =>
        analysisQueue.add(() => processAnalysis(item.id, jobId))
      )
    );

    await updateJobStats(jobId);
    await cleanupJobTempDir(jobId);

    await db.collectionJob.update({
      where: { id: jobId },
      data: { status: "completed", completedAt: new Date() },
    });

    await logJob(jobId, "Collection job completed");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    await logJob(jobId, `Job failed: ${message}`, "error");

    const current = await db.collectionJob.findUnique({ where: { id: jobId } });

    if (current && current.retryCount < current.maxRetries) {
      await db.collectionJob.update({
        where: { id: jobId },
        data: {
          status: "pending",
          retryCount: { increment: 1 },
          errorMessage: message,
        },
      });
      await logJob(jobId, `Scheduled retry ${current.retryCount + 1}/${current.maxRetries}`);
    } else {
      await db.collectionJob.update({
        where: { id: jobId },
        data: { status: "failed", errorMessage: message, completedAt: new Date() },
      });
    }
  }
}

async function processDownload(itemId: string, jobId: string): Promise<void> {
  const item = await db.collectedMeme.findUnique({ where: { id: itemId } });
  if (!item?.sourceUrl) return;

  await db.collectedMeme.update({
    where: { id: itemId },
    data: { status: "downloading" },
  });

  try {
    let filePath: string;
    let buffer: Buffer;

    if (item.sourceUrl.startsWith("file://")) {
      buffer = await readLocalImage(item.sourceUrl);
      const { writeFile, mkdir } = await import("fs/promises");
      const { join } = await import("path");
      const dir = join(process.cwd(), "tmp", "collector", jobId);
      await mkdir(dir, { recursive: true });
      filePath = join(dir, `${itemId}.jpg`);
      await writeFile(filePath, buffer);
    } else {
      const result = await downloadImage(item.sourceUrl, jobId);
      filePath = result.filePath;
      buffer = result.buffer;
    }

    const imageHash = await computeImageHash(buffer);

    if (await isDuplicate(imageHash)) {
      await cleanupTempFile(filePath);
      await db.collectedMeme.update({
        where: { id: itemId },
        data: { status: "duplicate", imageHash, errorMessage: "Duplicate image" },
      });
      await logJob(jobId, `Duplicate removed: ${item.sourceUrl}`, "info");
      await updateJobStats(jobId);
      return;
    }

    await db.collectedMeme.update({
      where: { id: itemId },
      data: { status: "downloaded", tempImagePath: filePath, imageHash },
    });
    await updateJobStats(jobId);
  } catch (error) {
    await handleItemFailure(itemId, jobId, error, "download");
  }
}

async function processAnalysis(itemId: string, jobId: string): Promise<void> {
  const item = await db.collectedMeme.findUnique({ where: { id: itemId } });
  if (!item?.tempImagePath) return;

  await db.collectedMeme.update({
    where: { id: itemId },
    data: { status: "analyzing" },
  });

  try {
    const analysis = await analyzeImageWithVision(item.tempImagePath);

    let imageUrl = "";
    let cloudinaryId = "";

    try {
      const { readFile } = await import("fs/promises");
      const buffer = await readFile(item.tempImagePath);
      const base64 = `data:image/jpeg;base64,${buffer.toString("base64")}`;
      const uploaded = await uploadImage(base64, "memesense/collector");
      imageUrl = uploaded.url;
      cloudinaryId = uploaded.publicId;
    } catch {
      await logJob(jobId, `Cloudinary upload skipped for ${itemId}`, "warn");
    }

    await db.collectedMeme.update({
      where: { id: itemId },
      data: {
        status: "pending_review",
        actorName: analysis.actorName,
        movieName: analysis.movieName,
        emotions: analysis.emotions,
        situations: analysis.situations,
        description: analysis.description,
        tags: analysis.tags,
        confidenceScore: analysis.confidenceScore,
        imageUrl: imageUrl || null,
        cloudinaryId: cloudinaryId || null,
        aiRawResponse: analysis as object,
      },
    });

    await cleanupTempFile(item.tempImagePath);
    await updateJobStats(jobId);
    await logJob(jobId, `Analyzed: ${analysis.title} (confidence: ${analysis.confidenceScore})`);
  } catch (error) {
    await handleItemFailure(itemId, jobId, error, "analysis");
  }
}

async function handleItemFailure(
  itemId: string,
  jobId: string,
  error: unknown,
  stage: string
): Promise<void> {
  const message = error instanceof Error ? error.message : "Unknown error";
  const item = await db.collectedMeme.findUnique({ where: { id: itemId } });
  if (!item) return;

  if (item.retryCount < item.maxRetries) {
    await db.collectedMeme.update({
      where: { id: itemId },
      data: {
        status: stage === "download" ? "discovered" : "downloaded",
        retryCount: { increment: 1 },
        errorMessage: message,
      },
    });
    await logJob(jobId, `Retry ${stage} for item ${itemId}: ${message}`, "warn");
  } else {
    await db.collectedMeme.update({
      where: { id: itemId },
      data: { status: "failed", errorMessage: message },
    });
    await logJob(jobId, `Failed ${stage} for item ${itemId}: ${message}`, "error");
  }

  await updateJobStats(jobId);
}

export async function createCollectionJob(
  source: CollectionSource,
  sourceConfig: SourceConfig
): Promise<string> {
  const job = await db.collectionJob.create({
    data: {
      source,
      sourceConfig: sourceConfig as object,
      status: "pending",
    },
  });

  await logJob(job.id, `Job created for source: ${source}`);
  return job.id;
}

export async function processNextPendingJob(): Promise<string | null> {
  const job = await db.collectionJob.findFirst({
    where: { status: "pending" },
    orderBy: { createdAt: "asc" },
  });

  if (!job) return null;

  await processCollectionJob(job.id);
  return job.id;
}

export async function getCollectorStats() {
  const [
    pendingJobs,
    runningJobs,
    awaitingReview,
    totalApproved,
    totalRejected,
    totalDuplicates,
  ] = await Promise.all([
    db.collectionJob.count({ where: { status: "pending" } }),
    db.collectionJob.count({ where: { status: "running" } }),
    db.collectedMeme.count({ where: { status: "pending_review" } }),
    db.collectedMeme.count({ where: { status: "approved" } }),
    db.collectedMeme.count({ where: { status: "rejected" } }),
    db.collectedMeme.count({ where: { status: "duplicate" } }),
  ]);

  const recentJobs = await db.collectionJob.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
    include: { _count: { select: { items: true, logs: true } } },
  });

  return {
    pendingJobs,
    runningJobs,
    awaitingReview,
    totalApproved,
    totalRejected,
    totalDuplicates,
    recentJobs,
  };
}
