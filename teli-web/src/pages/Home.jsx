import { useState, useEffect } from "react";
import { Home as HomeIcon, Search, User, LogOut, X, Star, Plus } from "lucide-react";

/* =========================
   Root
========================= */
export default function Home({ user, onLogout }) {
  const [tab, setTab] = useState("home");

  return (
    <div className="h-screen flex bg-neutral-50">
      {/* Sidebar */}
      <aside className="hidden md:flex md:flex-col w-64 border-r bg-white h-screen">
        <div className="px-6 py-5 border-b">
          <h1 className="text-2xl font-bold tracking-tight">Teli</h1>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <SidebarItem
            icon={<HomeIcon className="h-5 w-5" />}
            label="Home"
            active={tab === "home"}
            onClick={() => setTab("home")}
          />
          <SidebarItem
            icon={<Search className="h-5 w-5" />}
            label="Search"
            active={tab === "search"}
            onClick={() => setTab("search")}
          />
          <SidebarItem
            icon={<User className="h-5 w-5" />}
            label="Profile"
            active={tab === "profile"}
            onClick={() => setTab("profile")}
          />
        </nav>

        <div className="p-3 border-t">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-neutral-100"
            title="Log out"
          >
            <LogOut className="h-5 w-5" />
            <span className="text-sm font-medium">Log out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {tab === "home" && <HomeFeed />}
        {tab === "search" && <SearchPanel user={user} />}
        {tab === "profile" && <ProfilePanel user={user} />}
      </main>
    </div>
  );
}

/* =========================
   Sidebar Item
========================= */
function SidebarItem({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium
        ${active ? "bg-black text-white" : "hover:bg-neutral-100"}`}
    >
      <span className={`${active ? "text-white" : "text-neutral-700"}`}>{icon}</span>
      <span>{label}</span>
    </button>
  );
}

/* =========================
   Home (placeholder)
========================= */
function HomeFeed() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-xl font-semibold mb-2">Home</h2>
      <p className="text-neutral-600">
        Your feed will live here. Switch to <b>Search</b> to find shows.
      </p>
    </div>
  );
}

/* =========================
   Profile
========================= */
function ProfilePanel({ user }) {
  return (
    <div className="max-w-xl mx-auto p-6">
      <h2 className="text-xl font-semibold mb-4">Profile</h2>
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <Row label="Name" value={user?.name ?? "—"} />
        <Row label="Email" value={user?.email ?? "—"} />
        <Row label="Username" value={user?.username ?? "—"} />
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between py-3 border-b last:border-b-0">
      <span className="text-sm text-neutral-500">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

/* =========================
   Search + Details
========================= */
function SearchPanel({ user }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  async function handleSearch(e) {
    e?.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setErr("");
    try {
      const shows = await searchShows(query);
      setResults(shows);
    } catch (error) {
      console.error(error);
      setErr("Search failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-xl font-semibold mb-4">Search</h2>

      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search TV shows…"
          className="flex-1 border rounded-lg p-2 bg-white"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-blue-600 text-white"
        >
          Search
        </button>
      </form>

      {loading && <p className="text-sm text-neutral-500">Loading…</p>}
      {err && <p className="text-sm text-red-500">{err}</p>}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {results.map((show) => (
          <button
            key={show.id}
            onClick={() => setSelectedId(show.id)}
            className="text-left bg-white rounded-lg overflow-hidden border shadow-sm hover:shadow transition"
            title="Open details"
          >
            <img
              src={show.poster}
              alt={show.title}
              className="w-full h-64 object-cover"
            />
            <div className="p-3">
              <h3 className="font-semibold truncate">{show.title}</h3>
              <p className="text-xs text-neutral-500">{show.year}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Details modal */}
      <ShowDetailModal
        showId={selectedId}
        user={user}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}

/* =========================
   Modal: Show Details + Rating sync
========================= */
function ShowDetailModal({ showId, user, onClose }) {
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState(null);
  const [err, setErr] = useState("");
  const [rateOpen, setRateOpen] = useState(false);
  const [choice, setChoice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitErr, setSubmitErr] = useState("");

  // Load full details (with credits) when opened
  useEffect(() => {
    if (!showId) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      setErr("");
      try {
        const d = await fetchShowDetails(showId);
        if (!cancelled) setDetail(d);
      } catch (e) {
        console.error(e);
        if (!cancelled) setErr("Failed to load details.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [showId]);

  // Save rating (upsert) to backend
  async function submitRating() {
    try {
      setSubmitting(true);
      setSubmitErr("");

      const base = import.meta.env.VITE_API_URL || "http://localhost:4000";
      const res = await fetch(`${base}/ratings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id || user?._id || user?.userId, // support different shapes
          showId: detail.id,
          showTitle: detail.title,
          sentiment: choice.toLowerCase(), // "amazing" | "decent" | "bad"
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.msg || "Failed to save rating");
      }

      setRateOpen(false); // close prompt after success
    } catch (e) {
      console.error(e);
      setSubmitErr(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!showId) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop to close entire details modal */}
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      {/* Panel */}
      <div className="absolute inset-0 overflow-y-auto">
        <div className="mx-auto max-w-5xl my-8 px-4">
          <div className="relative rounded-xl overflow-hidden border shadow-xl bg-white">
            {/* Header / backdrop */}
            {detail?.backdrop ? (
              <div className="relative h-56 w-full bg-black">
                <img
                  src={detail.backdrop}
                  alt=""
                  className="h-full w-full object-cover opacity-80"
                />
                <button
                  onClick={onClose}
                  className="absolute top-3 right-3 rounded-full bg-black/70 p-2 text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="relative h-14 w-full bg-neutral-100">
                <button
                  onClick={onClose}
                  className="absolute top-3 right-3 rounded-full bg-black/70 p-2 text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            )}

            {/* Body */}
            <div className="p-5 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
              {/* Poster */}
              <div>
                {detail?.poster ? (
                  <img
                    src={detail.poster}
                    alt={detail.title}
                    className="w-[200px] h-[300px] object-cover rounded-lg border"
                  />
                ) : (
                  <div className="w-[200px] h-[300px] rounded-lg border bg-neutral-100" />
                )}
              </div>

              {/* Info */}
              <div className="min-w-0">
                {loading ? (
                  <p className="text-sm text-neutral-500">Loading…</p>
                ) : err ? (
                  <p className="text-sm text-red-500">{err}</p>
                ) : detail ? (
                  <>
                    {/* Title row + big Add button */}
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="text-2xl font-bold mb-1">{detail.title}</h2>
                      <button
                        className="shrink-0 inline-flex items-center gap-2 rounded-full bg-black text-white px-4 py-2 text-sm hover:opacity-90"
                        onClick={() => {
                          setChoice("");
                          setRateOpen(true);
                        }}
                        title="Add rating"
                      >
                        <Plus className="h-5 w-5" />
                        Add
                      </button>
                    </div>

                    {/* Ratings & meta */}
                    <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-700 mb-3">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <b>{detail.voteAverage}</b>
                        <span className="text-neutral-500">
                          ({detail.voteCount.toLocaleString()})
                        </span>
                      </span>
                      {detail.year && <span>• {detail.year}</span>}
                      {detail.status && <span>• {detail.status}</span>}
                      {detail.seasons != null && (
                        <span>• {detail.seasons} season{detail.seasons === 1 ? "" : "s"}</span>
                      )}
                      {detail.episodes != null && (
                        <span>• {detail.episodes} episodes</span>
                      )}
                    </div>

                    {/* Overview */}
                    {detail.overview && (
                      <p className="text-sm text-neutral-800 mb-4">
                        {detail.overview}
                      </p>
                    )}

                    {/* Rich fields */}
                    <MetaRow label="Genres" value={detail.genres?.join(", ")} />
                    <MetaRow label="Creators" value={detail.createdBy?.join(", ")} />
                    <MetaRow
                      label="Directors"
                      value={
                        detail.directors?.length ? detail.directors.join(", ") : "—"
                      }
                    />
                    <MetaRow
                      label="Top cast"
                      value={detail.cast?.length ? detail.cast.join(", ") : "—"}
                    />
                    <MetaRow label="Networks" value={detail.networks?.join(", ")} />
                    <MetaRow label="First air" value={detail.firstAirDate} />
                    <MetaRow label="Last air" value={detail.lastAirDate} />
                    {detail.runtime && (
                      <MetaRow label="Runtime" value={`${detail.runtime} min`} />
                    )}
                  </>
                ) : null}
              </div>
            </div>
          </div>

          {/* Spacer */}
          <div className="h-8" />
        </div>
      </div>

      {/* Beli-style rating prompt — only an X to close */}
      {rateOpen && detail && (
        <div className="fixed inset-0 z-[60]">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setRateOpen(false)}
          />
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              {/* Close X */}
              <button
                onClick={() => setRateOpen(false)}
                className="absolute top-3 right-3 rounded-full bg-black/70 p-2 text-white"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="text-xl font-bold mb-1">{detail.title}</h3>
              <p className="text-sm text-neutral-600 mb-4">How was it?</p>

              <div className="grid grid-cols-3 gap-3 mb-6">
                <SelectPill label="amazing" value={choice} onSelect={setChoice} />
                <SelectPill label="decent" value={choice} onSelect={setChoice} />
                <SelectPill label="bad" value={choice} onSelect={setChoice} />
              </div>

              {submitErr && (
                <p className="text-sm text-red-600 mb-2">{submitErr}</p>
              )}

              <button
                disabled={!choice || submitting || !user}
                onClick={submitRating}
                className={`w-full rounded-xl px-4 py-2 font-semibold ${
                  !choice || submitting || !user
                    ? "bg-neutral-200 text-neutral-500 cursor-not-allowed"
                    : "bg-black text-white"
                }`}
              >
                {submitting ? "Saving…" : "Okay"}
              </button>

              {!user && (
                <p className="text-xs text-neutral-500 mt-2">
                  You must be logged in to add a rating.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* --- Helper: pill --- */
function SelectPill({ label, value, onSelect }) {
  const active = value === label;
  return (
    <button
      onClick={() => onSelect(label)}
      className={`rounded-xl px-4 py-3 text-sm font-semibold border transition
        ${active ? "bg-black text-white border-black" : "bg-white text-black hover:bg-neutral-100"}`}
    >
      {label}
    </button>
  );
}

/* --- Helper: meta row --- */
function MetaRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="text-sm flex gap-2 py-1">
      <span className="w-28 shrink-0 text-neutral-500">{label}</span>
      <span className="text-neutral-900">{value}</span>
    </div>
  );
}

/* =========================
   TMDB helpers
========================= */
async function searchShows(query) {
  const apiKey = import.meta.env.VITE_TMDB_KEY;
  const url = `https://api.themoviedb.org/3/search/tv?query=${encodeURIComponent(
    query
  )}&language=en-US&page=1&include_adult=false&api_key=${apiKey}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("TMDB request failed");
  const data = await res.json();

  return data.results.map((s) => ({
    id: String(s.id),
    title: s.name,
    year: s.first_air_date ? s.first_air_date.split("-")[0] : "—",
    poster: s.poster_path
      ? `https://image.tmdb.org/t/p/w185${s.poster_path}`
      : "https://via.placeholder.com/185x278?text=No+Image",
  }));
}

async function fetchShowDetails(id) {
  const key = import.meta.env.VITE_TMDB_KEY;
  const base = "https://api.themoviedb.org/3";

  const [detailRes, creditsRes] = await Promise.all([
    fetch(`${base}/tv/${id}?api_key=${key}&language=en-US`),
    fetch(`${base}/tv/${id}/credits?api_key=${key}&language=en-US`),
  ]);

  if (!detailRes.ok) throw new Error("Failed to load details");
  if (!creditsRes.ok) throw new Error("Failed to load credits");

  const d = await detailRes.json();
  const c = await creditsRes.json();

  const poster = d.poster_path
    ? `https://image.tmdb.org/t/p/w342${d.poster_path}`
    : null;
  const backdrop = d.backdrop_path
    ? `https://image.tmdb.org/t/p/w780${d.backdrop_path}`
    : null;

  const directors =
    c.crew?.filter((p) => p.job === "Director").slice(0, 5).map((p) => p.name) || [];
  const cast = (c.cast || []).slice(0, 8).map((p) => p.name);

  return {
    id,
    title: d.name,
    overview: d.overview || "",
    poster,
    backdrop,
    voteAverage: d.vote_average ? d.vote_average.toFixed(1) : "—",
    voteCount: d.vote_count || 0,
    year: d.first_air_date ? d.first_air_date.split("-")[0] : "",
    firstAirDate: d.first_air_date || "",
    lastAirDate: d.last_air_date || "",
    status: d.status || "",
    seasons: d.number_of_seasons ?? null,
    episodes: d.number_of_episodes ?? null,
    genres: (d.genres || []).map((g) => g.name),
    networks: (d.networks || []).map((n) => n.name),
    createdBy: (d.created_by || []).map((p) => p.name),
    runtime:
      Array.isArray(d.episode_run_time) && d.episode_run_time.length
        ? d.episode_run_time[0]
        : null,
    directors,
    cast,
  };
}
