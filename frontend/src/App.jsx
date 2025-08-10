import { useState } from "react";
import "./App.css";
import { searchSongsPage } from "./utils/api";
import SongCard from "./components/SongCard";
import SearchBar from "./components/SearchBar";

const PAGE_LIMIT = 5;

function App() {
  const [songs, setSongs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [currentQuery, setCurrentQuery] = useState("");
  const [seenIds, setSeenIds] = useState(new Set());

  const searchSongsByName = async (title, startOffset = 0) => {
    try {
      const cleanTitle = title.trim();
      if (!cleanTitle) {
        setError("Please enter a song title.");
        return;
      }

      const isNewSearch = startOffset === 0;
      if (isNewSearch) {
        setSongs([]);
        setCurrentQuery(cleanTitle);
        setOffset(0);
        setSeenIds(new Set());
      }

      setError(null);
      setLoading(true);

      const { songs: newSongs, hasMore: moreAvailable } = await searchSongsPage(
        cleanTitle,
        startOffset,
        PAGE_LIMIT
      );

      const localSeen = isNewSearch ? new Set() : new Set(seenIds);
      const uniqueNewSongs = newSongs.filter((s) => !localSeen.has(s.id));
      uniqueNewSongs.forEach((s) => localSeen.add(s.id));

      setSeenIds(() => localSeen);
      setSongs((prev) => [...prev, ...uniqueNewSongs]);
      setOffset(startOffset + PAGE_LIMIT);
      setHasMore(moreAvailable);

      if (isNewSearch && newSongs.length === 0) {
        setError("No songs found.");
      }
    } catch (err) {
      console.error("API error:", err.message);
      setError("Failed to fetch songs. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <h1>🎵 Music Finder</h1>

      <SearchBar onSearch={(term) => searchSongsByName(term, 0)} />

      {error && <p className="error">{error}</p>}
      {loading && <p className="loading">Loading songs...</p>}

      <div className="songs-container">
        {songs?.length > 0 ? (
          songs.map((song) => <SongCard key={song.id} song={song} />)
        ) : (
          !error && !loading && <p className="loading">Search for songs to see results...</p>
        )}
      </div>

      {hasMore && !loading && songs.length > 0 && (
        <button
          className="load-more"
          onClick={() => searchSongsByName(currentQuery, offset)}
        >
          Load More
        </button>
      )}
    </div>
  );
}

export default App;