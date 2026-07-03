# Meme Collector Architecture

## Overview

The collector is a background pipeline that discovers Telugu meme images from the web, deduplicates them, analyzes them with AI vision, and places them in a **moderation queue**. Nothing is published until manually approved.

```
Sources → Discovery → Download → Hash/Dedup → AI Vision → Review Queue → Approve → Gallery
```

## Folder Structure

```
lib/collector/
  pipeline.ts          # Job orchestration, retries, stats
  discovery.ts         # Routes to source adapters
  image.ts             # Download, SHA+perceptual hash, dedup
  vision.ts            # OpenAI GPT-4o-mini vision analysis
  logger.ts            # Job logging + progress counters
  sources/
    reddit.ts          # Reddit JSON API
    pinterest.ts       # Pinterest search scrape
    website.ts         # Generic HTML image scraper (cheerio)
    url.ts             # Direct image URLs
    zip.ts             # ZIP folder upload

actions/collector.ts   # Approve, reject, bulk approve, edit metadata

app/api/collector/
  jobs/                # Create + list collection jobs
  jobs/[id]/           # Job status + logs
  worker/              # Process pending jobs (with retries)
  review/              # Pending review queue API
  review/[id]/         # Approve / reject / edit
  review/bulk-approve/ # Bulk approve
  upload-zip/          # ZIP upload endpoint

app/admin/
  collector/           # Start jobs, view stats + logs
  review/              # Moderation dashboard

scripts/collector-worker.ts  # Standalone polling worker
```

## Running

```bash
npm run dev                  # Next.js app
npm run collector:worker     # Background job processor
npx prisma migrate dev       # Apply schema
```
