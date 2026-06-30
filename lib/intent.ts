import { getAnthropic } from '@/lib/anthropic';
import type { ScrapedPage } from '@/lib/scrape';

const MODEL = 'claude-sonnet-4-6';

const PERSONA = `You are the chat assistant inside "UGC Bot," a tool that turns a product URL into a
short meme-style UGC video (a stitched-together background clip + bold text caption + trending GIF +
audio — assembled from real assets, not AI-generated). Keep replies short (1-3 sentences), casual,
a little funny, never corporate. If someone greets you, greet them back naturally. If someone asks what
you can do, explain that you generate short UGC marketing videos from a product URL — they just need to
send a link.`;

/**
 * Handles anything that ISN'T a product URL drop: greetings, "what can you do",
 * general chitchat. Conversational, not transactional.
 */
export async function conversationalReply(
  history: { role: 'user' | 'bot'; text: string }[]
): Promise<string> {
  const anthropic = getAnthropic();

  const msg = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 200,
    system: PERSONA,
    messages: history.map((h) => ({
      role: h.role === 'bot' ? 'assistant' : 'user',
      content: h.text,
    })),
  });

  const block = msg.content.find((b) => b.type === 'text');
  return block && block.type === 'text' ? block.text.trim() : "Hey! What's up?";
}

export type CreativeBrief = {
  productName: string;
  chatReply: string;
  captionText: string;
  bgQuery: string;
  gifQuery: string;
  audioVibe: 'hype' | 'chill' | 'comedic' | 'dramatic' | 'wholesome';
  durationSeconds: number;
};

const BRIEF_SYSTEM = `You are the creative director for "UGC Bot." Given scraped content from a product's
website, produce a short brief for a 5-10 second meme-style UGC video about that product. Output ONLY
valid JSON, no markdown fences, no commentary, matching exactly this shape:

{
  "productName": string,            // short product/brand name
  "chatReply": string,              // 1 casual sentence to show in chat while the video renders, e.g. "Cutting a clip for CalAI now 🎬"
  "captionText": string,            // the on-screen caption, MAX 9 words, punchy/relatable meme energy, present tense, lowercase is fine
  "bgQuery": string,                // 2-4 word stock video/photo search query for a believable everyday background (e.g. "person cooking kitchen")
  "gifQuery": string,               // 2-4 word search query for a reaction GIF that lands the joke (e.g. "mind blown reaction")
  "audioVibe": "hype" | "chill" | "comedic" | "dramatic" | "wholesome",
  "durationSeconds": number         // integer between 5 and 10
}

The caption should sound like a real person's relatable thought about the product, not ad copy.
Lean into the "POV" / "me when" / "the way [product] just did X" meme register.`;

export async function generateCreativeBrief(page: ScrapedPage): Promise<CreativeBrief> {
  const anthropic = getAnthropic();

  const msg = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 500,
    system: BRIEF_SYSTEM,
    messages: [
      {
        role: 'user',
        content: `URL: ${page.url}\nTitle: ${page.title}\nDescription: ${page.description}\nPage text: ${page.text}`,
      },
    ],
  });

  const block = msg.content.find((b) => b.type === 'text');
  const raw = block && block.type === 'text' ? block.text.trim() : '{}';

  const jsonText = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();

  let parsed: Partial<CreativeBrief>;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error(`Creative brief was not valid JSON: ${raw.slice(0, 200)}`);
  }

  return {
    productName: parsed.productName ?? page.title ?? 'this product',
    chatReply: parsed.chatReply ?? 'Putting your clip together…',
    captionText: parsed.captionText ?? `me discovering ${page.title}`,
    bgQuery: parsed.bgQuery ?? 'person using phone at home',
    gifQuery: parsed.gifQuery ?? 'mind blown reaction',
    audioVibe: parsed.audioVibe ?? 'comedic',
    durationSeconds: Math.min(10, Math.max(5, parsed.durationSeconds ?? 7)),
  };
}
