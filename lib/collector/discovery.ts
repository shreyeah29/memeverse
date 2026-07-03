import type { CollectionSource } from "@prisma/client";
import type { DiscoveredImage, SourceConfig } from "@/types/collector";
import { discoverFromReddit } from "./sources/reddit";
import { discoverFromPinterest } from "./sources/pinterest";
import { discoverFromWebsite } from "./sources/website";
import { discoverFromUrls } from "./sources/url";
import { discoverFromZip } from "./sources/zip";

export async function discoverImages(
  source: CollectionSource,
  config: SourceConfig,
  jobId: string
): Promise<DiscoveredImage[]> {
  switch (source) {
    case "reddit":
      return discoverFromReddit(config as Parameters<typeof discoverFromReddit>[0]);
    case "pinterest":
      return discoverFromPinterest(config as Parameters<typeof discoverFromPinterest>[0]);
    case "website":
      return discoverFromWebsite(config as Parameters<typeof discoverFromWebsite>[0]);
    case "url":
      return discoverFromUrls(config as Parameters<typeof discoverFromUrls>[0]);
    case "zip":
      return discoverFromZip(config as Parameters<typeof discoverFromZip>[0], jobId);
    case "manual":
      return discoverFromUrls(config as Parameters<typeof discoverFromUrls>[0]);
    default:
      throw new Error(`Unknown source: ${source}`);
  }
}
