// src/components/SongCard.jsx
import React, { useState } from "react";
import { fetchLyrics } from "../utils/lyrics";

const SongCard = ({ song }) => {
  const {
    title,
    artist,
    coverArt,
    shazamUrl,
    spotifyUrl,
    deezerUrl,
    appleMusicUrl,
  } = song;

  const [lyricsOpen, setLyricsOpen] = useState(false);
  const [lyrics, setLyrics] = useState(null);
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [lyricsError, setLyricsError] = useState(null);

  const openLink = (url) => {
    if (url) window.open(url, "_blank");
  };

  const handleToggleLyrics = async () => {
    const nowOpen = !lyricsOpen;
    setLyricsOpen(nowOpen);

    // If opening and we haven't fetched lyrics yet, fetch them
    if (nowOpen && !lyrics && !lyricsLoading && !lyricsError) {
      setLyricsLoading(true);
      setLyricsError(null);

      try {
        const { lyrics: fetched, error } = await fetchLyrics(artist, title);
        if (fetched) setLyrics(fetched);
        else setLyricsError(error || "Lyrics not found.");
      } catch (err) {
        setLyricsError(err.message || "Failed to fetch lyrics.");
      } finally {
        setLyricsLoading(false);
      }
    }
  };

  return (
    <div className="song-card">
      <img src={coverArt} alt={title} className="song-art" />
      <div className="song-info">
        <h3>{title}</h3>
        <p>{artist}</p>
      </div>

      <div className="links">
        {appleMusicUrl && (
          <button onClick={() => openLink(appleMusicUrl)}>Apple Music</button>
        )}
        {shazamUrl && <button onClick={() => openLink(shazamUrl)}>Shazam</button>}

        <button onClick={handleToggleLyrics} className="lyrics-button">
          {lyricsOpen ? "Hide Lyrics" : "Show Lyrics"}
        </button>
      </div>

      {lyricsOpen && (
        <div className="lyrics-section">
          {lyricsLoading && <p>Fetching lyrics…</p>}

          {lyricsError && (
            <div>
              <p className="error">{lyricsError}</p>
              <a
                href={`https://www.google.com/search?q=${encodeURIComponent(
                  `${title} ${artist} lyrics`
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                Search lyrics on the web
              </a>
            </div>
          )}

          {lyrics && <pre className="lyrics">{lyrics}</pre>}
        </div>
      )}
    </div>
  );
};

export default SongCard;
