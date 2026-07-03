import type { DiscoveredImage, RedditSourceConfig } from "@/types/collector";

const USER_AGENT =
  "MemeSenseCollector/1.0 (Telugu meme research; +https://memesense.app)";

export async function discoverFromReddit(
  config: RedditSourceConfig
): Promise<DiscoveredImage[]> {
  const { subreddits, limit = 25, sort = "hot" } = config;
  const discovered: DiscoveredImage[] = [];

  for (const subreddit of subreddits) {
    const url = `https://www.reddit.com/r/${subreddit}/${sort}.json?limit=${limit}`;
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) continue;

    const data = await response.json();
    const posts = data?.data?.children || [];

    for (const post of posts) {
      const p = post.data;
      if (!p) continue;

      const imageUrl =
        p.url_overridden_by_dest ||
        p.url;

      if (isImageUrl(imageUrl)) {
        discovered.push({ sourceUrl: imageUrl, title: p.title });
      }

      if (p.preview?.images?.[0]?.source?.url) {
        const previewUrl = p.preview.images[0].source.url.replace(/&amp;/g, "&");
        discovered.push({ sourceUrl: previewUrl, title: p.title });
      }

      if (p.gallery_data?.items) {
        for (const item of p.gallery_data.items) {
          const mediaId = item.media_id;
          const meta = p.media_metadata?.[mediaId];
          if (meta?.s?.u) {
            discovered.push({
              sourceUrl: meta.s.u.replace(/&amp;/g, "&"),
              title: p.title,
            });
          }
        }
      }
    }
  }

  return dedupeByUrl(discovered);
}

function isImageUrl(url: string): boolean {
  return /\.(jpg|jpeg|png|gif|webp)(\?|$)/i.test(url) || url.includes("i.redd.it");
}

function dedupeByUrl(images: DiscoveredImage[]): DiscoveredImage[] {
  const seen = new Set<string>();
  return images.filter((img) => {
    if (seen.has(img.sourceUrl)) return false;
    seen.add(img.sourceUrl);
    return true;
  });
}
