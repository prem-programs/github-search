import { useState } from "react";
import Search from "./components/Search";

function App() {
  const [focused, setFocused] = useState(false);

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-[#090a0f] text-zinc-100 overflow-x-hidden selection:bg-[#818cf8]/30 selection:text-white">
      {/* Subtle top radial ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(129,140,248,0.14),transparent_70%)]"
      />

      {/* Top Navigation */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5 sm:px-10">
        <a
          href="/"
          className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-90"
        >
          <img
            src="/favicon.svg"
            alt="Profilens logo"
            className="h-7 w-7 rounded-lg shadow-[0_0_20px_rgba(139,149,255,0.35)]"
          />
          <span className="text-[15px] font-semibold tracking-tight">
            Profilens
          </span>
        </a>

        <nav className="flex items-center gap-6 text-[13px] font-medium text-zinc-400">
          <button
            type="button"
            onClick={() => {}}
            className="cursor-pointer transition-colors hover:text-zinc-100"
            title="Compare developers (coming soon)"
          >
            Compare
          </button>
          <button
            type="button"
            onClick={() => {}}
            className="cursor-pointer transition-colors hover:text-zinc-100"
            title="Developer leaderboard (coming soon)"
          >
            Leaderboard
          </button>
          <a
            href="http://127.0.0.1:8000/docs"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-zinc-100"
          >
            API
          </a>
        </nav>
      </header>

      {/* Main Hero & Search */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-8">
        <h1 className="max-w-xl text-center text-4xl font-bold tracking-[-0.03em] text-white sm:text-[48px] sm:leading-[1.08]">
          Measure a developer’s real impact.
        </h1>

        <p className="mt-4 max-w-md text-center text-[15px] leading-relaxed text-zinc-400">
          Search any GitHub username for an instant read on contribution
          quality, consistency and reach.
        </p>

        <div className="mt-8 w-full">
          <Search focused={focused} onFocusChange={setFocused} />
        </div>
      </main>
    </div>
  );
}

export default App;
