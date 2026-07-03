import { NextRequest, NextResponse } from "next/server";
import {
  processCollectionJob,
  processNextPendingJob,
} from "@/lib/collector/pipeline";

function verifyWorker(request: NextRequest): boolean {
  const secret = process.env.COLLECTOR_WORKER_SECRET || process.env.ADMIN_SECRET;
  if (!secret) return process.env.NODE_ENV === "development";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function POST(request: NextRequest) {
  if (!verifyWorker(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const jobId = body.jobId as string | undefined;

    if (jobId) {
      await processCollectionJob(jobId);
      return NextResponse.json({ processed: jobId });
    }

    const processedId = await processNextPendingJob();
    return NextResponse.json({ processed: processedId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Worker failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export const maxDuration = 300;
