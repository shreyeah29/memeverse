import OpenAI from "openai";
import type { MemeTemplate } from "@/types";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export interface MemeCaptions {
  primary: string[];
  alternates: string[][];
}

const EMOTION_POOLS: Record<string, string[][]> = {
  angry: [
    ["you're fuming.", "this face said it first."],
    ["valid rage tbh.", "drop this and dip."],
    ["the anger? earned.", "send and walk away."],
    ["hold my chai.", "let them feel this."],
  ],
  savage: [
    ["no mercy needed.", "this one's brutal."],
    ["say it with the face.", "they're not ready."],
    ["savage mode on.", "deploy immediately."],
    ["zero chill energy.", "perfect for this."],
  ],
  funny: [
    ["okay this is hilarious.", "you need this one."],
    ["the comedy writes itself.", "send before they recover."],
    ["couldn't make this up.", "peak reaction face."],
    ["laugh first, send later.", "trust the vibe."],
  ],
  shocked: [
    ["wait WHAT.", "this is your face rn."],
    ["jaw on the floor.", "same energy honestly."],
    ["plot twist unlocked.", "react with this."],
    ["no way that happened.", "this says it all."],
  ],
  confused: [
    ["huh??", "same confusion here."],
    ["make it make sense.", "this is the mood."],
    ["brain loading...", "use this face."],
    ["lost and offended.", "fair reaction tbh."],
  ],
  sad: [
    ["rough one.", "this face feels it."],
    ["the pain is real.", "send with tissues."],
    ["mood: devastated.", "they'll get it."],
    ["sad but accurate.", "this hits different."],
  ],
  sarcastic: [
    ["oh sure, totally.", "the side-eye says it."],
    ["yeah right.", "this face doesn't buy it."],
    ["sarcasm loaded.", "fire when ready."],
    ["believable story.", "sure jan."],
  ],
  disappointed: [
    ["expected better.", "this face agrees."],
    ["classic letdown.", "send the disappointment."],
    ["not surprised tbh.", "called it."],
    ["they failed you.", "react accordingly."],
  ],
  waiting: [
    ["still waiting huh.", "this face gets it."],
    ["how long now?", "the patience is gone."],
    ["they're late again.", "we've been here."],
    ["clock's ticking.", "send the stare."],
  ],
  happy: [
    ["vibes are immaculate.", "celebrate with this."],
    ["good news energy.", "share the joy."],
    ["winning moment.", "this face matches."],
    ["pure happiness.", "send the hype."],
  ],
};

const EXPRESSION_HOOKS: Record<string, string[][]> = {
  grimace: [
    ["about to snap.", "held back just barely."],
    ["one more word...", "and it's over."],
  ],
  smug: [
    ["called it.", "told you so energy."],
    ["knew this would happen.", "smug and correct."],
  ],
  "side-eye": [
    ["sus behavior detected.", "the look says everything."],
    ["not buying it.", "side-eye activated."],
  ],
  shock: [
    ["did NOT see that coming.", "pure shock face."],
    ["brain.exe stopped.", "same reaction."],
  ],
  bored: [
    ["zero excitement.", "this meeting tho."],
    ["can't even pretend.", "boredom captured."],
  ],
  judging: [
    ["judgment passed.", "no appeal needed."],
    ["really though?", "the verdict is in."],
  ],
};

function hashPick(seed: string, length: number): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash % length;
}

function detectExpression(meme: MemeTemplate): string | null {
  const text = `${meme.title} ${meme.description} ${meme.tags?.map((t) => t.name).join(" ")}`.toLowerCase();
  for (const key of Object.keys(EXPRESSION_HOOKS)) {
    if (text.includes(key)) return key;
  }
  return null;
}

function shortenSituation(query: string): string {
  const cleaned = query.trim().toLowerCase().replace(/[.!?]+$/, "");
  const words = cleaned.split(/\s+/).slice(0, 5);
  return words.join(" ");
}

function buildSituationCaption(query: string, meme: MemeTemplate, seed: string): string[] {
  const situation = shortenSituation(query);
  const hooks = [
    [`"${situation}"`, "yeah... this one."],
    [`about that whole`, `"${situation}" thing...`],
    [`you said`, `"${situation}"`],
    [`for when it's`, `"${situation}"`],
  ];
  const pick = hooks[hashPick(seed + "sit", hooks.length)];
  const expression = detectExpression(meme);
  if (expression && hashPick(seed + "mix", 2) === 0) {
    const exprLines = EXPRESSION_HOOKS[expression];
    return exprLines[hashPick(seed + "expr", exprLines.length)];
  }
  return pick;
}

function buildEmotionCaptions(
  emotions: string[],
  meme: MemeTemplate,
  query: string,
  count: number
): string[][] {
  const results: string[][] = [];
  const used = new Set<string>();

  for (let i = 0; i < count; i++) {
    const seed = `${query}:${meme.id}:${i}`;
    const emotion = emotions[i % emotions.length] || emotions[0] || "funny";
    const pool = EMOTION_POOLS[emotion] || EMOTION_POOLS.funny;
    let lines = pool[hashPick(seed, pool.length)];

    if (i === 0 || hashPick(seed + "sit", 3) === 0) {
      lines = buildSituationCaption(query, meme, seed);
    }

    const key = lines.join("|");
    if (!used.has(key)) {
      used.add(key);
      results.push(lines);
    }
  }

  while (results.length < count) {
    const seed = `${query}:${meme.id}:fill${results.length}`;
    const pool = EMOTION_POOLS[emotions[0] || "funny"] || EMOTION_POOLS.funny;
    const lines = pool[hashPick(seed, pool.length)];
    if (!used.has(lines.join("|"))) {
      used.add(lines.join("|"));
      results.push(lines);
    } else {
      results.push(pool[results.length % pool.length]);
    }
  }

  return results;
}

async function generateAICaptions(
  query: string,
  meme: MemeTemplate,
  emotions: string[]
): Promise<string[][] | null> {
  if (!openai) return null;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You write short, punchy meme-delivery dialogue for a Telugu meme app. 
Given a user's situation and a meme's facial expression, write 3 different pairs of lines.
Rules:
- Exactly 2 lines per caption, max 6 words per line
- all lowercase, casual, witty, like a friend handing them the perfect meme
- reference the situation vibe AND the meme expression
- no emojis, no quotes around lines, no actor names
- emotions detected: ${emotions.join(", ")}
Return ONLY JSON: {"captions":[["line1","line2"],["line1","line2"],["line1","line2"]]}`,
        },
        {
          role: "user",
          content: `Situation: "${query}"
Meme expression: ${meme.description}
Meme vibe: ${meme.emotions?.map((e) => e.name).join(", ") || "reaction"}`,
        },
      ],
      temperature: 0.9,
      max_tokens: 200,
    });

    const content = response.choices[0]?.message?.content || "";
    const parsed = JSON.parse(content) as { captions: string[][] };
    if (!Array.isArray(parsed.captions) || parsed.captions.length === 0) return null;

    return parsed.captions
      .filter((c) => Array.isArray(c) && c.length >= 2)
      .map((c) => [c[0].toLowerCase(), c[1].toLowerCase()]);
  } catch {
    return null;
  }
}

export async function generateMemeCaptions(
  query: string,
  meme: MemeTemplate,
  emotions: string[]
): Promise<MemeCaptions> {
  const aiCaptions = await generateAICaptions(query, meme, emotions);

  if (aiCaptions && aiCaptions.length >= 2) {
    return {
      primary: aiCaptions[0],
      alternates: aiCaptions.slice(1),
    };
  }

  const all = buildEmotionCaptions(emotions, meme, query, 4);
  return {
    primary: all[0],
    alternates: all.slice(1),
  };
}
