export interface MemeTemplate {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  cloudinaryId?: string | null;
  language: string;
  actor?: Actor | null;
  movie?: Movie | null;
  emotions?: Emotion[];
  tags?: Tag[];
  situations?: string[];
  viewCount?: number;
  favoriteCount?: number;
  similarity?: number;
  createdAt?: Date;
}

export interface Actor {
  id: string;
  name: string;
  imageUrl?: string | null;
  _count?: { memes: number };
}

export interface Movie {
  id: string;
  title: string;
  year?: number | null;
}

export interface Emotion {
  id: string;
  name: string;
  slug: string;
  color?: string | null;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface SearchResult {
  query: string;
  topMatch: MemeTemplate | null;
  similarReactions: MemeTemplate[];
  savageReactions: MemeTemplate[];
  funnyAlternatives: MemeTemplate[];
  extractedEmotions: string[];
  caption?: string[];
  captionAlternates?: string[][];
}

export interface SearchHistoryItem {
  id: string;
  query: string;
  createdAt: Date;
}

export interface Collection {
  id: string;
  name: string;
  items: CollectionItem[];
  createdAt: Date;
}

export interface CollectionItem {
  id: string;
  memeTemplate: MemeTemplate;
}

export type MemeCategory = "top" | "similar" | "savage" | "funny";
