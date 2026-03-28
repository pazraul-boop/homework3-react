import { useEffect, useState } from "react";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

function App() {
  const [movies, setMovies] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMovies();
  }, [page, searchTerm, sortBy]);

  async function fetchMovies() {
    setLoading(true);
    setError("");

    try {
      const endpoint = searchTerm.trim()
        ? `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(
            searchTerm
          )}&page=${page}`
        : `${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${page}`;

      const response = await fetch(endpoint);

      if (!response.ok) {
        throw new Error("Failed to fetch movies.");
      }

      const data = await response.json();

      let results = [...(data.results || [])];

      if (sortBy === "release_asc") {
        results.sort(
          (a, b) => new Date(a.release_date || 0) - new Date(b.release_date || 0)
        );
      } else if (sortBy === "release_desc") {
        results.sort(
          (a, b) => new Date(b.release_date || 0) - new Date(a.release_date || 0)
        );
      } else if (sortBy === "rating_asc") {
        results.sort((a, b) => (a.vote_average || 0) - (b.vote_average || 0));
      } else if (sortBy === "rating_desc") {
        results.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
      }

      setMovies(results);
      setTotalPages(data.total_pages || 1);
    } catch (err) {
      setError(err.message);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }

  function handleSearchChange(e) {
    setSearchTerm(e.target.value);
    setPage(1);
  }

  function handleSortChange(e) {
    setSortBy(e.target.value);
    setPage(1);
  }

  return (
    <div>
      <header className="site-header">
        <h1 className="site-title">Movie Explorer</h1>

        <div className="controls">
          <input
            type="text"
            placeholder="Search for a movie..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search"
          />

          <select value={sortBy} onChange={handleSortChange} className="sort">
            <option value="">Sort By</option>
            <option value="release_asc">Release Date (Asc)</option>
            <option value="release_desc">Release Date (Desc)</option>
            <option value="rating_asc">Rating (Asc)</option>
            <option value="rating_desc">Rating (Desc)</option>
          </select>
        </div>
      </header>

      <main className="page">
        {loading && <p className="status">Loading...</p>}
        {error && <p className="status">{error}</p>}

        {!loading && !error && movies.length === 0 && (
          <p className="status">No movies found.</p>
        )}

        <section className="grid">
          {movies.map((movie) => (
            <article className="card" key={movie.id}>
              <div className="poster-wrap">
                {movie.poster_path ? (
                  <img
                    src={`${IMAGE_BASE}${movie.poster_path}`}
                    alt={movie.title}
                    className="poster"
                  />
                ) : (
                  <div className="poster-fallback">No poster available</div>
                )}
              </div>

              <h2 className="title">{movie.title}</h2>
              <p className="meta">Release Date: {movie.release_date || "N/A"}</p>
              <p className="meta">
                Rating:{" "}
                {movie.vote_average !== undefined
                  ? Number(movie.vote_average).toFixed(1).replace(/\.0$/, "")
                  : "N/A"}
              </p>
            </article>
          ))}
        </section>

        <div className="pagination">
          <button
            className="btn"
            onClick={() => setPage((prev) => prev - 1)}
            disabled={page === 1}
          >
            Previous
          </button>

          <div className="page-label">
            Page {page} of {totalPages}
          </div>

          <button
            className="btn"
            onClick={() => setPage((prev) => prev + 1)}
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      </main>
    </div>
  );
}

export default App;