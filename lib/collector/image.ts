import { mkdir, writeFile, readFile, unlink, rm } from "fs/promises";
import { join } from "path";
import { createHash } from "crypto";
import sharp from "sharp";
import { db } from "@/lib/db";

export const TEMP_DIR = join(process.cwd(), "tmp", "collector");

export async function ensureTempDir(): Promise<string> {
  await mkdir(TEMP_DIR, { recursive: true });
  return TEMP_DIR;
}

export async function downloadImage(
  url: string,
  jobId: string
): Promise<{ filePath: string; buffer: Buffer }> {
  const dir = join(TEMP_DIR, jobId);
  await mkdir(dir, { recursive: true });

  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "MemeSenseCollector/1.0 (Telugu meme research; +https://memesense.app)",
      Accept: "image/*",
    },
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) {
    throw new Error(`Download failed: ${response.status} ${response.statusText}`);
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.startsWith("image/")) {
    throw new Error(`Not an image: ${contentType}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());

  if (buffer.length < 1024) {
    throw new Error("Image too small (< 1KB)");
  }

  if (buffer.length > 15 * 1024 * 1024) {
    throw new Error("Image too large (> 15MB)");
  }

  const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 16);
  const ext = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
  const filePath = join(dir, `${hash}.${ext}`);

  await writeFile(filePath, buffer);
  return { filePath, buffer };
}

export async function computeImageHash(buffer: Buffer): Promise<string> {
  const resized = await sharp(buffer)
    .resize(16, 16, { fit: "fill" })
    .grayscale()
    .raw()
    .toBuffer();

  const sha256 = createHash("sha256").update(buffer).digest("hex");
  const avg = resized.reduce((sum, b) => sum + b, 0) / resized.length;

  let perceptual = "";
  for (const pixel of resized) {
    perceptual += pixel >= avg ? "1" : "0";
  }

  const perceptualHex = BigInt("0b" + perceptual).toString(16).padStart(16, "0");
  return `${sha256.slice(0, 32)}:${perceptualHex}`;
}

export function hammingDistance(hash1: string, hash2: string): number {
  const p1 = hash1.split(":")[1];
  const p2 = hash2.split(":")[1];
  if (!p1 || !p2 || p1.length !== p2.length) return Infinity;

  let distance = 0;
  for (let i = 0; i < p1.length; i++) {
    const xor = parseInt(p1[i], 16) ^ parseInt(p2[i], 16);
    distance += xor.toString(2).split("1").length - 1;
  }
  return distance;
}

export async function isDuplicate(imageHash: string): Promise<boolean> {
  const exact = await db.collectedMeme.findFirst({
    where: {
      imageHash,
      status: { notIn: ["failed", "rejected"] },
    },
  });
  if (exact) return true;

  const template = await db.memeTemplate.findFirst({
    where: { imageHash },
  });
  if (template) return true;

  const recent = await db.collectedMeme.findMany({
    where: {
      imageHash: { not: null },
      status: { in: ["analyzed", "pending_review", "approved"] },
    },
    select: { imageHash: true },
    take: 500,
    orderBy: { createdAt: "desc" },
  });

  for (const item of recent) {
    if (item.imageHash && hammingDistance(imageHash, item.imageHash) < 8) {
      return true;
    }
  }

  return false;
}

export async function cleanupTempFile(filePath: string | null | undefined): Promise<void> {
  if (!filePath) return;
  try {
    await unlink(filePath);
  } catch {
    // already removed
  }
}

export async function cleanupJobTempDir(jobId: string): Promise<void> {
  try {
    await rm(join(TEMP_DIR, jobId), { recursive: true, force: true });
  } catch {
    // ignore
  }
}

export async function readImageAsBase64(filePath: string): Promise<string> {
  const buffer = await readFile(filePath);
  const meta = await sharp(buffer).metadata();
  const mime = meta.format === "png" ? "image/png" : meta.format === "webp" ? "image/webp" : "image/jpeg";
  return `data:${mime};base64,${buffer.toString("base64")}`;
}
