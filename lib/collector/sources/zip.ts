import { readdir, readFile } from "fs/promises";
import { join, extname } from "path";
import AdmZip from "adm-zip";
import type { DiscoveredImage, ZipSourceConfig } from "@/types/collector";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp"]);

export async function discoverFromZip(
  config: ZipSourceConfig,
  jobId: string
): Promise<DiscoveredImage[]> {
  if (!config.filePath) {
    throw new Error("ZIP file path is required");
  }

  const ext = extname(config.filePath).toLowerCase();
  const extractDir = join(process.cwd(), "tmp", "collector", jobId, "zip-extract");

  if (ext === ".zip") {
    const zip = new AdmZip(config.filePath);
    zip.extractAllTo(extractDir, true);
  } else {
    throw new Error("Only ZIP files are supported");
  }

  const files = await walkDir(extractDir);
  return files
    .filter((f) => {
      const name = f.split("/").pop() || "";
      if (name.startsWith("._") || f.includes("__MACOSX")) return false;
      return IMAGE_EXTENSIONS.has(extname(f).toLowerCase());
    })
    .map((filePath) => ({
      sourceUrl: `file://${filePath}`,
      title: filePath.split("/").pop(),
    }));
}

async function walkDir(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkDir(fullPath)));
    } else {
      files.push(fullPath);
    }
  }

  return files;
}

export async function readLocalImage(filePath: string): Promise<Buffer> {
  const path = filePath.replace("file://", "");
  return readFile(path);
}
