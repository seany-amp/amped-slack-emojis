import { Outlet, Link, useLocation } from "react-router";
import type { Route } from "./+types/layout";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Emoji Vault - Slack Emoji Directory" },
    { name: "description", content: "Discover and collect your workspace emojis" },
  ];
}

export default function Layout() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900">
      {/* Header - Clean & Editorial */}
      <header className="border-b-2 border-gray-900 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="flex items-baseline gap-3 mb-2">
            <span className="text-5xl">😊</span>
            <h1 className="text-5xl font-bold tracking-tight text-gray-900">
              Emoji Vault
            </h1>
          </div>
          <p className="text-lg text-gray-600 font-light">
            A curated directory of your workspace emojis
          </p>
        </div>
      </header>

      {/* Navigation - Minimal */}
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 flex gap-8">
          {[
            { to: "/", label: "Browse" },
            { to: "/whats-new", label: "New" },
            { to: "/favorites", label: "Saved" },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`py-4 font-semibold text-sm uppercase tracking-wide border-b-2 transition-colors ${
                isActive(item.to)
                  ? "border-gray-900 text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <Outlet />
        </div>
      </main>

      {/* Footer - Minimal */}
      <footer className="border-t border-gray-200 bg-gray-50 py-8 mt-12">
        <div className="max-w-4xl mx-auto px-6 text-center text-sm text-gray-600">
          <p>
            Built with Cloudflare Workers & React
            <span className="mx-3">•</span>
            <a href="#" className="underline hover:text-gray-900">About</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
