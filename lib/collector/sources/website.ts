import * as cheerio from "cheerio";
import type { DiscoveredImage, WebsiteSourceConfig } from "@/types/collector";

const USER_AGENT =
  "MemeSenseCollector/1.0 (Telugu meme research; +https://memesense.app)";

export async function discoverFromWebsite(
  config: WebsiteSourceConfig
): Promise<DiscoveredImage[]> {
  const { url, imageSelector = "img", maxImages = 50 } = config;

  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    throw new Error(`Website fetch failed: ${response.status}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);
  const baseUrl = new URL(url);
  const discovered: DiscoveredImage[] = [];

  $(imageSelector).each((_, el) => {
    const src = $(el).attr("src") || $(el).attr("data-src") || $(el).attr("data-lazy-src");
    if (!src) return;

    let imageUrl: string;
    try {
      imageUrl = new URL(src, baseUrl.origin).href;
    } catch {
      return;
    }

    if (!isLikelyMemeImage(imageUrl)) return;

    discovered.push({
      sourceUrl: imageUrl,
      title: $(el).attr("alt") || $(el).attr("title") || undefined,
    });
  });

  const seen = new Set<string>();
  return discovered
    .filter((img) => {
      if (seen.has(img.sourceUrl)) return false;
      seen.add(img.sourceUrl);
      return true;
    })
    .slice(0, maxImages);
}

function isLikelyMemeImage(url: string): boolean {
  if (url.includes("logo") || url.includes("icon") || url.includes("avatar")) return false;
  if (url.includes("sprite") || url.includes("1x1") || url.includes("pixel")) return false;
  return /\.(jpg|jpeg|png|gif|webp)(\?|$)/i.test(url) || url.includes("/wp-content/") || url.includes("/uploads/");
}
