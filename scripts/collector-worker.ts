#!/usr/bin/env tsx
/**
 * Background worker for MemeSense collector pipeline.
 * Run: npm run collector:worker
 * Polls pending jobs and processes them with retries.
 */

import "dotenv/config";

const WORKER_INTERVAL_MS = 10_000;
const API_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const SECRET = process.env.COLLECTOR_WORKER_SECRET || process.env.ADMIN_SECRET || "";

async function processNext(): Promise<boolean> {
  const response = await fetch(`${API_URL}/api/collector/worker`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SECRET}`,
    },
    body: JSON.stringify({}),
  });

  if (!response.ok) {
    const err = await response.text();
    console.error(`[worker] Error: ${response.status} ${err}`);
    return false;
  }

  const data = await response.json();
  if (data.processed) {
    console.log(`[worker] Processed job: ${data.processed}`);
    return true;
  }

  return false;
}

async function run(): Promise<void> {
  console.log("[worker] MemeSense collector worker started");
  console.log(`[worker] Polling ${API_URL} every ${WORKER_INTERVAL_MS / 1000}s`);

  while (true) {
    try {
      const processed = await processNext();
      if (!processed) {
        await new Promise((r) => setTimeout(r, WORKER_INTERVAL_MS));
      }
    } catch (error) {
      console.error("[worker] Fatal error:", error);
      await new Promise((r) => setTimeout(r, WORKER_INTERVAL_MS));
    }
  }
}

run();
