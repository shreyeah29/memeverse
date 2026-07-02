export const APP_NAME = "MemeSense";
export const APP_DESCRIPTION =
  "Find the perfect meme for every situation. AI-powered semantic search for Telugu meme templates and reaction images.";

export const LANGUAGES = [
  { value: "telugu", label: "Telugu" },
  { value: "hindi", label: "Hindi" },
  { value: "english", label: "English" },
  { value: "tamil", label: "Tamil" },
] as const;

export const EMOTION_COLORS: Record<string, string> = {
  angry: "#ef4444",
  funny: "#f59e0b",
  savage: "#a855f7",
  sad: "#3b82f6",
  shocked: "#ec4899",
  confused: "#6366f1",
  happy: "#22c55e",
  sarcastic: "#8b5cf6",
  waiting: "#64748b",
  disappointed: "#78716c",
};

export const FLOATING_MEMES = [
  { src: "https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=200&h=200&fit=crop", alt: "Meme 1" },
  { src: "https://images.unsplash.com/photo-1611605698335-8b1569810432?w=200&h=200&fit=crop", alt: "Meme 2" },
  { src: "https://images.unsplash.com/photo-1611162616305-c69b3037c7bb?w=200&h=200&fit=crop", alt: "Meme 3" },
  { src: "https://images.unsplash.com/photo-1614680376573-df3480f0c6ff?w=200&h=200&fit=crop", alt: "Meme 4" },
  { src: "https://images.unsplash.com/photo-1611162616811-70d2505e5dcb?w=200&h=200&fit=crop", alt: "Meme 5" },
  { src: "https://images.unsplash.com/photo-1611162617474-5b21e039e967?w=200&h=200&fit=crop", alt: "Meme 6" },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Describe Your Situation",
    description: "Type what's happening in natural language — like telling a friend.",
    icon: "MessageSquare",
  },
  {
    step: "02",
    title: "AI Understands Intent",
    description: "Our AI extracts emotions, context, and intent from your description.",
    icon: "Brain",
  },
  {
    step: "03",
    title: "Get Perfect Memes",
    description: "Receive the most relevant meme templates, reactions, and alternatives.",
    icon: "Sparkles",
  },
] as const;
