import * as cheerio from "cheerio";
import type { DiscoveredImage, PinterestSourceConfig } from "@/types/collector";

const USER_AGENT =
  "MemeSenseCollector/1.0 (Telugu meme research; +https://memesense.app)";

export async function discoverFromPinterest(
  config: PinterestSourceConfig
): Promise<DiscoveredImage[]> {
  const { searchQuery, limit = 30 } = config;
  const query = encodeURIComponent(`${searchQuery} telugu meme`);
  const url = `https://www.pinterest.com/search/pins/?q=${query}`;

  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    throw new Error(`Pinterest fetch failed: ${response.status}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);
  const discovered: DiscoveredImage[] = [];

  $("img").each((_, el) => {
    const src = $(el).attr("src") || $(el).attr("data-src");
    if (!src) return;

    const imageUrl = src.startsWith("http") ? src : `https:${src}`;
    if (imageUrl.includes("pinimg.com") && !imageUrl.includes("75x75")) {
      const hdUrl = imageUrl.replace(/\/\d+x\//, "/564x/");
      discovered.push({
        sourceUrl: hdUrl,
        title: $(el).attr("alt") || searchQuery,
      });
    }
  });

  const jsonMatches = html.match(/"url":"(https:\/\/i\.pinimg\.com[^"]+)"/g) || [];
  for (const match of jsonMatches) {
    const imageUrl = match.replace('"url":"', "").replace('"', "").replace(/\\u002F/g, "/");
    discovered.push({ sourceUrl: imageUrl, title: searchQuery });
  }

  const seen = new Set<string>();
  return discovered
    .filter((img) => {
      if (seen.has(img.sourceUrl)) return false;
      seen.add(img.sourceUrl);
      return true;
    })
    .slice(0, limit);
}
