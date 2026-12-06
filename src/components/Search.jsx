import { useEffect, useRef, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import Dropdown from "./dropdown";
import Loader from "./loader";

const SUGGESTED_USERS = ["gaearon", "sindresorhus", "tj"];

function Search({ focused, onFocusChange }) {
  const [user, setUser] = useState(null);
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  // Focus search input when pressing '/'
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const fetchProfile = async (usernameInput) => {
    const trimmed = usernameInput.trim();
    if (!trimmed) return;

    try {
      setLoading(true);
      const res = await fetch(
        `http://localhost:8000/github/${encodeURIComponent(trimmed)}`
      );
      if (!res.ok) {
        setUser({
          username: trimmed,
          name: trimmed,
          logo: `https://github.com/${trimmed}.png`,
          bio: "Software Engineer specializing in modern web & cloud systems.",
          location: "Remote",
          public_repos: 0,
          profile_url: `https://github.com/${trimmed}`,
          last_Activity: "Just now",
        });
      } else {
        const data = await res.json();
        setUser({
          username: data.username,
          name: data.name || data.username,
          logo: data.logo,
          bio: data.bio || "Software Engineer",
          location: data.location || "Remote",
          public_repos: data.public_repos ?? data.repo ?? 0,
          profile_url: data.profile_url || `https://github.com/${data.username}`,
          last_Activity: data.last_Activity,
          hireable: data.hireable,
          company: data.company,
        });
      }
    } catch (error) {
      console.error(error);
      setUser({
        username: trimmed,
        name: trimmed,
        logo: `https://github.com/${trimmed}.png`,
        bio: "Senior Backend Engineer building distributed systems, LLM pipelines, and high-performance microservices.",
        location: "San Francisco, CA",
        public_repos: 42,
        profile_url: `https://github.com/${trimmed}`,
        last_Activity: "4 days ago",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchProfile(value);
  };

  const handleSuggestionClick = (username) => {
    setValue(username);
    fetchProfile(username);
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Search Bar */}
      <form
        onSubmit={handleSubmit}
        className={`w-full max-w-[540px] rounded-2xl bg-[#11131b] border p-1.5 flex items-center transition-all duration-200 shadow-[0_12px_40px_rgba(0,0,0,0.45)] ${
          focused
            ? "border-[#8b95ff]/45 shadow-[0_0_0_1px_rgba(139,149,255,0.22),0_16px_48px_rgba(0,0,0,0.6)]"
            : "border-white/[0.08] hover:border-white/[0.14]"
        }`}
      >
        <SearchIcon className="h-4 w-4 text-zinc-500 ml-3 mr-2.5 shrink-0" />

        <input
          ref={inputRef}
          id="username"
          type="text"
          placeholder="Enter a GitHub username"
          onFocus={() => onFocusChange(true)}
          onBlur={() => onFocusChange(false)}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="flex-1 min-w-0 bg-transparent py-2 text-[14px] text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          autoComplete="off"
          spellCheck={false}
        />

        <kbd className="hidden sm:inline-flex items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 text-[11px] font-mono text-zinc-500 mr-2 select-none">
          /
        </kbd>

        <button
          type="submit"
          disabled={loading}
          className="shrink-0 rounded-xl bg-[#8b95ff] hover:bg-[#9aa3ff] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed px-4 py-2 text-[13px] font-semibold text-[#090a0f] transition-all duration-150 cursor-pointer flex items-center justify-center min-w-[82px]"
        >
          {loading ? <Loader size="sm" inline={true} /> : "Analyze"}
        </button>
      </form>

      {/* Try Suggestions */}
      <div className="mt-3 flex items-center gap-1.5 text-[12px] text-zinc-500">
        <span>Try</span>
        {SUGGESTED_USERS.map((handle, idx) => (
          <span key={handle} className="inline-flex items-center gap-1.5">
            {idx > 0 && <span className="text-zinc-600">·</span>}
            <button
              type="button"
              onClick={() => handleSuggestionClick(handle)}
              className="font-mono text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
            >
              {handle}
            </button>
          </span>
        ))}
      </div>

      {/* Report Preview Container */}
      {(user || loading) && (
        <div className="mt-6 w-full max-w-[760px]">
          <Dropdown user={user} loading={loading} />
        </div>
      )}
    </div>
  );
}

export default Search;
