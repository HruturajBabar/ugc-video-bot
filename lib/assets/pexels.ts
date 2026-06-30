export type BackgroundAsset = {
  type: 'video' | 'image';
  url: string;
};

/**
 * Prefers a vertical-friendly video; falls back to a photo if no decent
 * video match exists for the query. Pexels' video search ranks by
 * relevance/popularity, which is a reasonable proxy for "looks current."
 */
export async function fetchBackground(query: string): Promise<BackgroundAsset> {
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) throw new Error('PEXELS_API_KEY is not set');

  const videoRes = await fetch(
    `https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=5&orientation=portrait`,
    { headers: { Authorization: apiKey } }
  );

  if (videoRes.ok) {
    const data = await videoRes.json();
    const video = data?.videos?.[0];
    const file =
      video?.video_files?.find((f: any) => f.quality === 'hd' && f.width < f.height) ??
      video?.video_files?.[0];
    if (file?.link) {
      return { type: 'video', url: file.link };
    }
  }

  const photoRes = await fetch(
    `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=5&orientation=portrait`,
    { headers: { Authorization: apiKey } }
  );
  if (!photoRes.ok) throw new Error(`Pexels photo search failed: ${photoRes.status}`);

  const photoData = await photoRes.json();
  const photo = photoData?.photos?.[0];
  if (!photo?.src?.large2x) throw new Error(`No Pexels background found for "${query}"`);

  return { type: 'image', url: photo.src.large2x };
}
