// src/utils/lyrics.jsx
export async function fetchLyrics(artist, title) {
  const sanitize = (str) => {
    if (!str) return "";
    return str
      .replace(/\(.*?\)/g, "") // Remove content in parentheses
      .replace(/\[.*?\]/g, "") // Remove content in brackets
      .replace(/\s+/g, " ") // Normalize spaces
      .trim();
  };

  const a = encodeURIComponent(sanitize(artist));
  const t = encodeURIComponent(sanitize(title));

  if (!a || !t) {
    console.error("Missing artist or title:", { artist, title });
    return { lyrics: null, error: "Missing artist or title" };
  }

  // Try Lyrics.ovh API
  try {
    const response = await fetch(`https://api.lyrics.ovh/v1/${a}/${t}`);
    if (!response.ok) throw new Error(`Lyrics.ovh API error (${response.status})`);
    const data = await response.json();
    const lyrics = data.lyrics?.trim();
    if (lyrics) return { lyrics, error: null };
    throw new Error("Lyrics not found in Lyrics.ovh response");
  } catch (err) {
    console.error("Lyrics.ovh API failed:", err.message);
  }

  // Fallback: Search Genius via web query
  try {
    const searchQuery = encodeURIComponent(`${sanitize(artist)} ${sanitize(title)} lyrics site:genius.com`);
    const response = await fetch(
      `https://corsproxy.io/?${encodeURIComponent(`https://www.google.com/search?q=${searchQuery}`)}`
    );
    if (!response.ok) throw new Error(`Failed to fetch search results (${response.status})`);

    const text = await response.text();
    const geniusUrlMatch = text.match(/https:\/\/genius\.com\/[^"]+/);
    if (!geniusUrlMatch) throw new Error("No Genius lyrics page found");

    const geniusUrl = geniusUrlMatch[0];
    const lyricsResponse = await fetch(
      `https://corsproxy.io/?${encodeURIComponent(geniusUrl)}`
    );
    if (!lyricsResponse.ok) throw new Error(`Failed to fetch Genius page (${lyricsResponse.status})`);

    const lyricsPage = await lyricsResponse.text();
    const lyricsMatch = lyricsPage.match(/<div[^>]+class="[^"]*Lyrics__Container.*?>([\s\S]*?)<\/div>/i);
    if (!lyricsMatch) throw new Error("Lyrics not found on Genius page");

    let lyrics = lyricsMatch[1]
      .replace(/<[^>]+>/g, "") // Remove HTML tags
      .replace(/\n{2,}/g, "\n") // Normalize newlines
      .trim();

    return { lyrics, error: null };
  } catch (err) {
    console.error("Genius fallback failed:", err.message);
    return {
      lyrics: null,
      error: err.message || "Failed to fetch lyrics from fallback.",
    };
  }
}