export async function fetchGif(query: string): Promise<string> {
  const apiKey = process.env.GIPHY_API_KEY;
  if (!apiKey) throw new Error('GIPHY_API_KEY is not set');

  const res = await fetch(
    `https://api.giphy.com/v1/gifs/search?api_key=${apiKey}&q=${encodeURIComponent(
      query
    )}&limit=8&rating=pg-13&bundle=messaging_non_clips`
  );
  if (!res.ok) throw new Error(`Giphy search failed: ${res.status}`);

  const data = await res.json();
  // Giphy's default sort is relevance, which on a popular reaction-style query
  // is a decent stand-in for "currently circulating." Take the top hit.
  const gif = data?.data?.[0];
  const url = gif?.images?.original?.url ?? gif?.images?.downsized_large?.url;
  if (!url) throw new Error(`No GIF found for "${query}"`);

  return url;
}
