"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { GlassCard } from "@/components/glass-card";
import { toast } from "sonner";
import { Loader2, Play, Upload } from "lucide-react";

const SOURCE_PRESETS = {
  reddit: {
    source: "reddit",
    config: { subreddits: ["telugu", "tollywood", "IndianDankMemes"], limit: 20 },
  },
  pinterest: {
    source: "pinterest",
    config: { searchQuery: "telugu meme template", limit: 30 },
  },
  website: {
    source: "website",
    config: { url: "", maxImages: 40 },
  },
  url: {
    source: "url",
    config: { urls: [] as string[] },
  },
};

export function CollectorPanel() {
  const [loading, setLoading] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [urls, setUrls] = useState("");
  const [zipFile, setZipFile] = useState<File | null>(null);

  const startJob = async (source: string, config: object) => {
    setLoading(true);
    try {
      const res = await fetch("/api/collector/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, config }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      await fetch("/api/collector/worker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: data.jobId }),
      });

      toast.success(`Job started: ${data.jobId.slice(0, 8)}...`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to start job");
    } finally {
      setLoading(false);
    }
  };

  const uploadZip = async () => {
    if (!zipFile) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", zipFile);
      const res = await fetch("/api/collector/upload-zip", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`ZIP job started: ${data.jobId.slice(0, 8)}...`);
      setZipFile(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "ZIP upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard className="space-y-4">
          <h3 className="font-semibold">Reddit</h3>
          <p className="text-sm text-muted-foreground">
            Scrape r/telugu, r/tollywood, r/IndianDankMemes
          </p>
          <Button
            disabled={loading}
            onClick={() => startJob("reddit", SOURCE_PRESETS.reddit.config)}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}
            Start Reddit Collection
          </Button>
        </GlassCard>

        <GlassCard className="space-y-4">
          <h3 className="font-semibold">Pinterest</h3>
          <p className="text-sm text-muted-foreground">
            Search Telugu meme templates on Pinterest
          </p>
          <Button
            disabled={loading}
            onClick={() => startJob("pinterest", SOURCE_PRESETS.pinterest.config)}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}
            Start Pinterest Collection
          </Button>
        </GlassCard>

        <GlassCard className="space-y-4">
          <h3 className="font-semibold">Website Scraper</h3>
          <div>
            <Label htmlFor="website">Meme website URL</Label>
            <Input
              id="website"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://example.com/memes"
              className="mt-1"
            />
          </div>
          <Button
            disabled={loading || !websiteUrl}
            onClick={() => startJob("website", { url: websiteUrl, maxImages: 40 })}
            className="bg-purple-600 hover:bg-purple-700"
          >
            Scrape Website
          </Button>
        </GlassCard>

        <GlassCard className="space-y-4">
          <h3 className="font-semibold">Direct URLs</h3>
          <div>
            <Label htmlFor="urls">Image URLs (one per line)</Label>
            <Textarea
              id="urls"
              value={urls}
              onChange={(e) => setUrls(e.target.value)}
              placeholder="https://example.com/meme1.jpg&#10;https://example.com/meme2.png"
              className="mt-1"
              rows={4}
            />
          </div>
          <Button
            disabled={loading || !urls.trim()}
            onClick={() =>
              startJob("url", {
                urls: urls.split("\n").map((u) => u.trim()).filter(Boolean),
              })
            }
            className="bg-purple-600 hover:bg-purple-700"
          >
            Import URLs
          </Button>
        </GlassCard>
      </div>

      <GlassCard className="space-y-4">
        <h3 className="font-semibold">ZIP Upload</h3>
        <p className="text-sm text-muted-foreground">
          Upload a folder of meme images as a ZIP file
        </p>
        <Input
          type="file"
          accept=".zip"
          onChange={(e) => setZipFile(e.target.files?.[0] || null)}
        />
        <Button
          disabled={loading || !zipFile}
          onClick={uploadZip}
          className="bg-purple-600 hover:bg-purple-700"
        >
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          Upload & Process ZIP
        </Button>
      </GlassCard>
    </div>
  );
}
