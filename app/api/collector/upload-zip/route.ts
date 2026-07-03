import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { createCollectionJob } from "@/lib/collector/pipeline";
import { processCollectionJob } from "@/lib/collector/pipeline";

function verifyAdmin(request: NextRequest): boolean {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return process.env.NODE_ENV === "development";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function POST(request: NextRequest) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "ZIP file required" }, { status: 400 });
  }

  const uploadDir = join(process.cwd(), "tmp", "uploads");
  await mkdir(uploadDir, { recursive: true });

  const filePath = join(uploadDir, `${Date.now()}-${file.name}`);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filePath, buffer);

  const jobId = await createCollectionJob("zip", { filePath });

  processCollectionJob(jobId).catch(console.error);

  return NextResponse.json({ jobId, status: "pending" }, { status: 201 });
}

export const maxDuration = 300;
