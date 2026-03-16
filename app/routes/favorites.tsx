import { useState, useEffect } from "react";
import type { Route } from "./+types/favorites";

interface Emoji {
  name: string;
  url: string;
}

export function meta({}: Route.MetaArgs) {
  return [{ title: "Saved - Emoji Vault" }];
}

export default function Favorites() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [emojis, setEmojis] = useState<Emoji[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        if (typeof window !== "undefined") {
          const saved = localStorage.getItem("emoji-favorites");
          const favList = saved ? JSON.parse(saved) : [];
          setFavorites(favList);
        }

        const response = await fetch("/api/emojis");
        if (response.ok) {
          const data = await response.json();
          setEmojis(data.emojis || []);
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const favoriteEmojis = emojis.filter((e) => favorites.includes(e.name));

  const removeFavorite = (name: string) => {
    const updated = favorites.filter((f) => f !== name);
    setFavorites(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("emoji-favorites", JSON.stringify(updated));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  if (favoriteEmojis.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-4xl mb-4">☆</p>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Saved Emojis</h2>
        <p className="text-gray-600">Start saving emojis from the Browse section.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold mb-2 text-gray-900">Saved Emojis</h2>
        <p className="text-gray-600">
          {favoriteEmojis.length} item{favoriteEmojis.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-4">
        {favoriteEmojis.map((emoji) => (
          <div key={emoji.name} className="group">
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
                  onClick={() => removeFavorite(emoji.name)}
                  className="flex-1 py-2 border border-gray-900 bg-gray-900 text-white hover:bg-white hover:text-gray-900 transition-colors"
                  title="Remove"
                >
                  ✕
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
    </div>
  );
}
