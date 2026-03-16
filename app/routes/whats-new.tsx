import { useState, useEffect } from "react";
import type { Route } from "./+types/whats-new";

interface Emoji {
  name: string;
  url: string;
}

export function meta({}: Route.MetaArgs) {
  return [{ title: "New - Emoji Vault" }];
}

export default function WhatsNew() {
  const [newEmojis, setNewEmojis] = useState<Emoji[]>([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        if (typeof window !== "undefined") {
          const saved = localStorage.getItem("emoji-favorites");
          setFavorites(saved ? JSON.parse(saved) : []);
        }

        const response = await fetch("/api/emojis/recent?limit=12");
        if (response.ok) {
          const data = await response.json();
          setNewEmojis(data.emojis || []);
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const toggleFavorite = (name: string) => {
    const updated = favorites.includes(name)
      ? favorites.filter((f) => f !== name)
      : [...favorites, name];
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

  if (newEmojis.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-4xl mb-4">✨</p>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No New Emojis</h2>
        <p className="text-gray-600">Check back later for new additions.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold mb-2 text-gray-900">Recently Added</h2>
        <p className="text-gray-600">
          {newEmojis.length} new emoji{newEmojis.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-4">
        {newEmojis.map((emoji, index) => (
          <div
            key={emoji.name}
            className="emoji-card group relative"
            style={{ animationDelay: `${index * 20}ms` }}
          >
            <div className="border border-gray-200 bg-white hover:border-gray-900 p-4 text-center space-y-3 transition-all">
              {/* Badge */}
              <div className="absolute -top-2 -right-2 bg-gray-900 text-white text-xs font-bold px-2 py-1">
                NEW
              </div>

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
    </div>
  );
}
