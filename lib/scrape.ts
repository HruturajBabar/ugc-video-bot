import * as cheerio from 'cheerio';

export type ScrapedPage = {
  url: string;
  title: string;
  description: string;
  text: string;
};

const UA =
  'Mozilla/5.0 (compatible; UGCBot/1.0; +https://example.com/bot) AppleWebKit/537.36';

/**
 * Fetches a page and pulls out just enough signal for the LLM to understand
 * the product: title, meta description, and a capped slice of visible text.
 * Deliberately not a full readability pass — speed over completeness here.
 */
export async function scrapeUrl(rawUrl: string): Promise<ScrapedPage> {
  const url = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;

  const res = await fetch(url, {
    headers: { 'User-Agent': UA },
    redirect: 'follow',
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  $('script, style, noscript, svg, nav, footer').remove();

  const title = $('title').first().text().trim() || $('h1').first().text().trim();
  const description =
    $('meta[name="description"]').attr('content')?.trim() ||
    $('meta[property="og:description"]').attr('content')?.trim() ||
    '';

  const bodyText = $('body').text().replace(/\s+/g, ' ').trim();

  return {
    url,
    title,
    description,
    text: bodyText.slice(0, 4000),
  };
}

/** Very loose check — good enough to branch chat intent, not a validator. */
export function looksLikeUrl(text: string): string | null {
  const match = text.match(/\b((https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/[^\s]*)?)\b/i);
  if (!match) return null;
  const candidate = match[1];
  // filter out obvious non-domains (e.g. "e.g." catches the regex above)
  if (!/\.[a-z]{2,}/i.test(candidate)) return null;
  return candidate;
}
