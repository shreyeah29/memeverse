import type {
  CollectionSource,
  JobStatus,
  CollectedItemStatus,
  MemeStatus,
} from "@prisma/client";

export interface RedditSourceConfig {
  subreddits: string[];
  limit?: number;
  sort?: "hot" | "new" | "top";
}

export interface PinterestSourceConfig {
  searchQuery: string;
  limit?: number;
}

export interface WebsiteSourceConfig {
  url: string;
  imageSelector?: string;
  maxImages?: number;
}

export interface UrlSourceConfig {
  urls: string[];
}

export interface ZipSourceConfig {
  filePath?: string;
}

export type SourceConfig =
  | RedditSourceConfig
  | PinterestSourceConfig
  | WebsiteSourceConfig
  | UrlSourceConfig
  | ZipSourceConfig;

export interface DiscoveredImage {
  sourceUrl: string;
  title?: string;
}

export interface VisionAnalysisResult {
  actorName: string | null;
  movieName: string | null;
  emotions: string[];
  situations: string[];
  description: string;
  tags: string[];
  confidenceScore: number;
  title: string;
}

export interface JobStats {
  imagesDiscovered: number;
  imagesDownloaded: number;
  duplicatesRemoved: number;
  imagesAnalyzed: number;
  imagesFailed: number;
  awaitingReview: number;
}

export interface CollectorProgress extends JobStats {
  jobId: string;
  status: JobStatus;
  source: CollectionSource;
  errorMessage?: string | null;
}

export type { CollectionSource, JobStatus, CollectedItemStatus, MemeStatus };
