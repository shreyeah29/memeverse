import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const EMBEDDING_MODEL = process.env.EMBEDDING_MODEL || "text-embedding-3-small";
const EMBEDDING_DIMENSIONS = 1536;

export async function generateEmbedding(text: string): Promise<number[]> {
  if (!openai) {
    return generateMockEmbedding(text);
  }

  const response = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: text,
    dimensions: EMBEDDING_DIMENSIONS,
  });

  return response.data[0].embedding;
}

export async function extractEmotionsFromQuery(query: string): Promise<string[]> {
  if (!openai) {
    return extractMockEmotions(query);
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Extract 2-4 emotions from the user's situation. Return only a JSON array of lowercase emotion words like angry, funny, savage, sad, shocked, confused, happy, sarcastic, waiting, disappointed.",
        },
        { role: "user", content: query },
      ],
      temperature: 0.3,
      max_tokens: 100,
    });

    const content = response.choices[0]?.message?.content || "[]";
    return JSON.parse(content);
  } catch {
    return extractMockEmotions(query);
  }
}

function generateMockEmbedding(text: string): number[] {
  const embedding = new Array(EMBEDDING_DIMENSIONS).fill(0);
  const words = text.toLowerCase().split(/\s+/);

  words.forEach((word, i) => {
    for (let j = 0; j < word.length; j++) {
      const idx = (word.charCodeAt(j) * (i + 1) * (j + 1)) % EMBEDDING_DIMENSIONS;
      embedding[idx] += 0.1;
    }
  });

  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0)) || 1;
  return embedding.map((val) => val / magnitude);
}

function extractMockEmotions(query: string): string[] {
  const lower = query.toLowerCase();
  const emotions: string[] = [];

  if (/wait|late|hour|minute|coming/.test(lower)) emotions.push("waiting", "disappointed");
  if (/angry|mad|furious|annoyed/.test(lower)) emotions.push("angry");
  if (/funny|lol|hilarious|joke/.test(lower)) emotions.push("funny");
  if (/savage|roast|burn|destroy/.test(lower)) emotions.push("savage");
  if (/sad|cry|depressed|upset/.test(lower)) emotions.push("sad");
  if (/shock|surprise|wow|omg/.test(lower)) emotions.push("shocked");
  if (/confus|what|huh|understand/.test(lower)) emotions.push("confused");
  if (/happy|excited|celebrate|yay/.test(lower)) emotions.push("happy");
  if (/sarcas|irony|yeah right/.test(lower)) emotions.push("sarcastic");
  if (/meeting|manager|boss|work/.test(lower)) emotions.push("disappointed", "sarcastic");

  return emotions.length > 0 ? [...new Set(emotions)].slice(0, 4) : ["funny", "confused"];
}
