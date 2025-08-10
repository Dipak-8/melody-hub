// utils/api.jsx

const API_URL = 'https://shazam.p.rapidapi.com/search';
const API_HOST = 'shazam.p.rapidapi.com';
const API_KEY = '3e824f3bc4msh591b75382051744p10b321jsn6248d14e9ef1';

/**
 * Fetch one page of Shazam search results
 * @param {string} query
 * @param {number} offset Where to start results from
 * @param {number} limit How many per page (Shazam usually returns 5)
 * @returns {Promise<{songs: Array, hasMore: boolean}>}
 */
export async function searchSongsPage(query, offset = 0, limit = 5) {
  try {
    const response = await fetch(
      `${API_URL}?term=${encodeURIComponent(query)}&locale=en-US&offset=${offset}&limit=${limit}`,
      {
        method: 'GET',
        headers: {
          'x-rapidapi-key': API_KEY,
          'x-rapidapi-host': API_HOST,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.tracks?.hits?.length) {
      return { songs: [], hasMore: false };
    }

    const songs = formatShazamResults(data.tracks.hits);

    // Shazam doesn't tell total count, so if we got less than limit → probably no more
    const hasMore = songs.length === limit;

    return { songs, hasMore };
  } catch (error) {
    console.error('API error:', error.message);
    return { songs: [], hasMore: false };
  }
}

function formatShazamResults(hits) {
  return hits.map((hit) => {
    const track = hit.track;
    return {
      id: track.key,
      title: track.title,
      artist: track.subtitle,
      coverArt: track.images?.coverart,
      shazamUrl: track.share?.href,
      spotifyUrl: getProviderUrl(track, 'SPOTIFY'),
      deezerUrl: getProviderUrl(track, 'DEEZER'),
      appleMusicUrl: getAppleMusicUrl(track),
    };
  });
}

function getProviderUrl(track, providerName) {
  const provider = track.hub?.providers?.find((p) => p.type === providerName);
  return provider?.actions?.[0]?.uri || null;
}

function getAppleMusicUrl(track) {
  const action = track.hub?.actions?.find((a) => a.type === 'uri');
  return action?.uri || null;
}
