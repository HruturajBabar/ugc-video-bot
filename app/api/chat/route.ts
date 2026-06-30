import { NextRequest, NextResponse } from 'next/server';
import { scrapeUrl, looksLikeUrl } from '@/lib/scrape';
import { conversationalReply, generateCreativeBrief } from '@/lib/intent';
import { fetchBackground } from '@/lib/assets/pexels';
import { fetchGif } from '@/lib/assets/giphy';
import { pickAudio } from '@/lib/assets/audioBank';
import { renderUgcVideo } from '@/lib/video/renderVideo';
import type { ChatApiRequest, ChatApiResponse } from '@/lib/types';

export const maxDuration = 120;

export async function POST(req: NextRequest) {
  const body: ChatApiRequest = await req.json();
  const history = body.messages ?? [];
  const lastUserMessage = [...history].reverse().find((m) => m.role === 'user');

  if (!lastUserMessage) {
    return NextResponse.json<ChatApiResponse>({ reply: "Say something and I'll respond!" });
  }

  const url = looksLikeUrl(lastUserMessage.text);

  // No URL in the message → just chat naturally (greeting, capability question, etc.)
  if (!url) {
    try {
      const reply = await conversationalReply(history);
      return NextResponse.json<ChatApiResponse>({ reply });
    } catch (err) {
      console.error('conversationalReply failed', err);
      return NextResponse.json<ChatApiResponse>(
        { reply: "Hey! Send me a product URL and I'll make you a clip." },
        { status: 200 }
      );
    }
  }

  // A URL was dropped → run the full product → video pipeline.
  try {
    const page = await scrapeUrl(url);
    const brief = await generateCreativeBrief(page);

    const [background, gifUrl] = await Promise.all([
      fetchBackground(brief.bgQuery),
      fetchGif(brief.gifQuery),
    ]);
    const audioFile = pickAudio(brief.audioVibe);

    const videoUrl = await renderUgcVideo({
      backgroundUrl: background.url,
      backgroundType: background.type,
      captionText: brief.captionText,
      gifUrl,
      audioFile,
      durationSeconds: brief.durationSeconds,
    });

    return NextResponse.json<ChatApiResponse>({
      reply: brief.chatReply,
      video: {
        url: videoUrl,
        captionText: brief.captionText,
        bgQuery: brief.bgQuery,
        gifQuery: brief.gifQuery,
        audioVibe: brief.audioVibe,
        durationSeconds: brief.durationSeconds,
      },
    });
  } catch (err) {
    console.error('product pipeline failed', err);
    return NextResponse.json<ChatApiResponse>(
      {
        reply:
          "Couldn't pull that together — might be a site that blocks scraping, or one of my asset APIs hiccuped. Want to try another link?",
      },
      { status: 200 }
    );
  }
}
