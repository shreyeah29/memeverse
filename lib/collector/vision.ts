import OpenAI from "openai";
import { readImageAsBase64 } from "./image";
import type { VisionAnalysisResult } from "@/types/collector";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const VISION_PROMPT = `You are an expert at reading facial expressions in Telugu cinema reaction images and meme templates.

Analyze ONLY the facial expression(s) in this image. Ignore actor/movie unless very obvious.

Return ONLY valid JSON:
{
  "title": "short name based on the expression, e.g. 'Smug Knowing Look' or 'Judging Side-Eye'",
  "actorName": "actor name only if clearly recognizable, else null",
  "movieName": "movie name only if clearly recognizable, else null",
  "emotions": ["primary facial emotions: smug, shocked, waiting, disgusted, laughing, crying, judging, confused, angry, playful, etc."],
  "situations": ["real-life situations where this expression fits, e.g. 'friend is late', 'hearing a bad joke'"],
  "description": "1 sentence describing the facial expression and what it conveys",
  "tags": ["expression-based search tags"],
  "confidenceScore": 0.0 to 1.0
}

Focus on facial expression as the primary signal. Title must describe the expression, not the actor.`;

export async function analyzeImageWithVision(
  filePath: string
): Promise<VisionAnalysisResult> {
  if (!openai) {
    return mockVisionAnalysis();
  }

  const imageBase64 = await readImageAsBase64(filePath);

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: VISION_PROMPT },
          { type: "image_url", image_url: { url: imageBase64, detail: "low" } },
        ],
      },
    ],
    max_tokens: 600,
    temperature: 0.2,
  });

  const content = response.choices[0]?.message?.content || "{}";
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Vision model returned invalid JSON");

  const parsed = JSON.parse(jsonMatch[0]);
  return {
    title: parsed.title || "Telugu Meme Template",
    actorName: parsed.actorName || null,
    movieName: parsed.movieName || null,
    emotions: Array.isArray(parsed.emotions) ? parsed.emotions : [],
    situations: Array.isArray(parsed.situations) ? parsed.situations : [],
    description: parsed.description || "",
    tags: Array.isArray(parsed.tags) ? parsed.tags : [],
    confidenceScore: typeof parsed.confidenceScore === "number" ? parsed.confidenceScore : 0.5,
  };
}

function mockVisionAnalysis(): VisionAnalysisResult {
  return {
    title: "Facial Reaction",
    actorName: null,
    movieName: null,
    emotions: ["confused", "funny"],
    situations: ["unexpected moment", "awkward reaction"],
    description: "A reaction face expressing confusion or mild amusement.",
    tags: ["reaction", "expression", "telugu"],
    confidenceScore: 0.3,
  };
}
