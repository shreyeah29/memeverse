import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createCollectionJob, getCollectorStats } from "@/lib/collector/pipeline";
import type { CollectionSource } from "@prisma/client";

const createJobSchema = z.object({
  source: z.enum(["reddit", "pinterest", "website", "url", "zip", "manual"]),
  config: z.record(z.string(), z.unknown()),
});

function verifyAdmin(request: NextRequest): boolean {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return process.env.NODE_ENV === "development";
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

export async function GET(request: NextRequest) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const stats = await getCollectorStats();
  return NextResponse.json(stats);
}

export async function POST(request: NextRequest) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createJobSchema.parse(body);
    const jobId = await createCollectionJob(
      parsed.source as CollectionSource,
      parsed.config
    );

    return NextResponse.json({ jobId, status: "pending" }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
