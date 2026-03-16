import { useState, useEffect, useMemo } from "react";
import type { Route } from "./+types/home";

interface Emoji {
  name: string;
  url: string;
  created_at?: string;
}

export function meta({}: Route.MetaArgs) {
  return [{ title: "Browse Emojis - Emoji Vault" }];
}

export default function Home() {
  const [emojis, setEmojis] = useState<Emoji[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("emoji-favorites");
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [page, setPage] = useState(0);
  const pageSize = 24;

  useEffect(() => {
    const fetchEmojis = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/emojis");
        if (!response.ok) throw new Error("Failed to fetch emojis");
        const data = await response.json();
        setEmojis(data.emojis || []);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        setEmojis([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEmojis();
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("emoji-favorites", JSON.stringify(favorites));
    }
  }, [favorites]);

  const toggleFavorite = (name: string) => {
    setFavorites((prev) =>
      prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name]
    );
  };

  const filtered = useMemo(
    () =>
      emojis.filter((e) =>
        e.name.toLowerCase().includes(search.toLowerCase())
      ),
    [emojis, search]
  );

  const paged = useMemo(
    () => filtered.slice(page * pageSize, (page + 1) * pageSize),
    [filtered, page]
  );

  const maxPages = Math.ceil(filtered.length / pageSize);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold mb-2 text-gray-900">Browse Emojis</h2>
        <p className="text-gray-600">
          {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          {search && ` for "${search}"`}
        </p>
      </div>

      {/* Search */}
      <div>
        <input
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          className="w-full max-w-md px-4 py-3 border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-gray-900 bg-white"
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <div className="text-gray-400">Loading emojis...</div>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="border-l-4 border-gray-900 bg-gray-50 p-4">
          <p className="font-semibold text-gray-900">Error</p>
          <p className="text-sm text-gray-600">{error}</p>
        </div>
      )}

      {/* Grid */}
      {!loading && !error && paged.length > 0 && (
        <div className="space-y-8">
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-4">
            {paged.map((emoji, index) => (
              <div
                key={emoji.name}
                className="emoji-card group"
                style={{ animationDelay: `${index * 20}ms` }}
              >
                <div className="border border-gray-200 bg-white hover:border-gray-900 p-4 text-center space-y-3 transition-all">
                  {/* Emoji */}
                  {emoji.url && (
                    <img
                      src={emoji.url}
                      alt={emoji.name}
                      className="w-12 h-12 mx-auto object-contain"
                      onError={(e) => (e.currentTarget.style.display = "none")}
                    />
                  )}

                  {/* Name */}
                  <p className="text-xs font-semibold text-gray-700 line-clamp-2 h-8 flex items-center justify-center">
                    {emoji.name}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2 text-xs">
                    <button
                      onClick={() => toggleFavorite(emoji.name)}
                      className={`flex-1 py-2 border transition-colors ${
                        favorites.includes(emoji.name)
                          ? "border-gray-900 bg-gray-900 text-white"
                          : "border-gray-300 bg-white text-gray-900 hover:border-gray-900"
                      }`}
                      title={favorites.includes(emoji.name) ? "Remove from saved" : "Add to saved"}
                    >
                      {favorites.includes(emoji.name) ? "★" : "☆"}
                    </button>
                    <button
                      onClick={() => emoji.url && navigator.clipboard.writeText(emoji.url)}
                      className="flex-1 py-2 border border-gray-300 bg-white text-gray-900 hover:border-gray-900 transition-colors"
                      title="Copy URL"
                    >
                      📋
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {maxPages > 1 && (
            <div className="flex items-center justify-between pt-8 border-t border-gray-200">
              <button
                onClick={() => setPage(Math.max(0, page - 1))}
                disabled={page === 0}
                className="px-4 py-2 border border-gray-300 text-gray-900 hover:border-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {page + 1} of {maxPages}
              </span>
              <button
                onClick={() => setPage(Math.min(maxPages - 1, page + 1))}
                disabled={page >= maxPages - 1}
                className="px-4 py-2 border border-gray-300 text-gray-900 hover:border-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* Empty search */}
      {!loading && !error && filtered.length === 0 && emojis.length > 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600">No emojis found matching "{search}"</p>
        </div>
      )}

      {/* No data */}
      {!loading && !error && emojis.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600">No emojis available. Check your Slack connection.</p>
        </div>
      )}
    </div>
  );
}
