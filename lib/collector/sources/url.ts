import type { DiscoveredImage, UrlSourceConfig } from "@/types/collector";

export async function discoverFromUrls(
  config: UrlSourceConfig
): Promise<DiscoveredImage[]> {
  return config.urls.map((url) => ({ sourceUrl: url }));
}
