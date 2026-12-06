import React, { useState, useEffect, useMemo } from "react";
import { motion } from "motion/react";
import {
  X,
  MapPin,
  Users,
  GitFork,
  Briefcase,
  Check,
  Code2,
  FileText,
  GitPullRequest,
  GitCommit,
  Star,
  Flame,
  MessageSquare,
  Plus,
  Calendar,
  Pencil,
  Folder,
  Activity,
  Award,
  Terminal,
  Copy,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

interface ModalProps {
  onClose: () => void;
  user?: any;
  repo?: any;
}

const SPRING_TRANSITION = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.8,
} as const;

const MODAL_BACKDROP_VARIANTS = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2, ease: "easeOut" as const } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: "easeIn" as const } },
} as const;

const MODAL_PANEL_VARIANTS = {
  initial: { opacity: 0, scale: 0.95, y: 16 },
  animate: { opacity: 1, scale: 1, y: 0, transition: SPRING_TRANSITION },
  exit: { opacity: 0, scale: 0.96, y: 12, transition: { duration: 0.15 } },
} as const;


export const Modal: React.FC<ModalProps> = ({ onClose, user }) => {
  const [copied, setCopied] = useState(false);

  // Esc key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Lock body scroll
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);





  // Analytics and real data types
  type Analytics = {
    username: string;
    devScore: number;
    profile: {
      name: string;
      avatarUrl?: string;
      location?: string;
      hireableStatus?: string;
      company?: string;
      followers?: number;
      following?: number;
      publicRepos?: number;
    };
    badges: Array<{
      id: string;
      name: string;
      earned: boolean;
      variant: string;
    }>;
    coreMetrics: {
      commitsPerMonth: number;
      commitsSubtitle: string;
      prMergeRate: number;
      prMergeSubtitle: string;
      starsEarned: string | number;
      starsSubtitle: string;
      streak: string;
      streakSubtitle: string;
      reviewsGiven: number;
      reviewsSubtitle: string;
      linesAdded: string;
      linesAddedSubtitle: string;
    };
    prBreakdown: {
      merged: number;
      open: number;
      closed: number;
      total: number;
      mergeRate: number;
      avgReviewCycles: number;
      avgTimeToMerge: string;
      reviewsOnOthers: number;
    };
    collaborationSignals: {
      teamRepos: string;
      prsInOthersRepos: number;
      issueComments: number;
      forksOfOthers: number;
      wikiOrDiscussions: number;
      badgeTitle: string;
    };
    commitQuality: {
      descriptiveMessages: number;
      conventionalCommits: number;
      avgMessageLength: string;
      referencesIssues: number;
      hygieneRating: string;
    };
  };

  type HeatmapDay = {
    date: string;
    count: number;
    level: string | null;
  };

  type Skills = {
    skill: string;
    percentage: number;
  };
  type Repos = {
    repoName: string;
    lang: string;
    lastUpdated: string;
  };
  type iRepo = {
    name: string;
    stargazers_count?: number;
    forks_count?: number;
    size?: number;
    language?: string;
    updated_at?: string;
    impact_score?: number;
  };
  type Activity = {
    type: string;
    color: string;
    text: string;
    time: string;
  };

  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [realHeatmap, setRealHeatmap] = useState<HeatmapDay[] | null>(null);
  const [skill, setskill] = useState<Skills[]>([]);
  const [irepo, setirepo] = useState<iRepo[]>([]);
  const [Activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);

  // Format user dynamic data with rich fallbacks
  const username = user?.login || user?.username || "github_username";
  const displayName = analytics?.profile?.name || user?.name || username;
  const avatarUrl = analytics?.profile?.avatarUrl || user?.avatar_url || user?.logo || user?.avatar || null;
  const location = analytics?.profile?.location || user?.location || "Pune, Maharashtra";
  const hireableStatus = analytics?.profile?.hireableStatus || (user?.hireable ? "Open to work" : user?.company || "Open to work");
  const devScore = analytics?.devScore ?? (user?.public_repos
    ? Math.min(99, Math.max(65, Math.floor(user.public_repos * 1.4 + 68)))
    : 90);

  // Generate 182 deterministic heatmap cells for 6 months (26 cols x 7 rows) fallback
  const fallbackHeatmapData = useMemo(() => {
    const levels = [null, "l1", "l1", "l2", "l2", "l3", "l3", "l4"];
    const seed = username.split("").reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
    const result: HeatmapDay[] = [];
    for (let i = 0; i < 182; i++) {
      const pseudoRandom = (Math.sin(seed + i * 1.5) + 1) / 2;
      if (pseudoRandom > 0.42) {
        const levelIdx = Math.floor(pseudoRandom * 7) + 1;
        result.push({ date: `Day ${i + 1}`, count: levelIdx, level: levels[levelIdx] || "l1" });
      } else {
        result.push({ date: `Day ${i + 1}`, count: 0, level: null });
      }
    }
    return result;
  }, [username]);

  const fetchData = async () => {
    if (!username || username === "github_username") return;
    try {
      setLoading(true);
      // Ensure repos and skills are synced in backend
      try {
        await fetch(`http://localhost:8000/github/${encodeURIComponent(username)}/repos`);
      } catch (e) {
        console.error("Failed to sync repos:", e);
      }

      const [resLang, resImpact, resActivity, resAnalytics, resContrib] = await Promise.all([
        fetch(`http://localhost:8000/github/${encodeURIComponent(username)}/language`).catch(() => null),
        fetch(`http://localhost:8000/github/${encodeURIComponent(username)}/impact`).catch(() => null),
        fetch(`http://localhost:8000/github/${encodeURIComponent(username)}/activity`).catch(() => null),
        fetch(`http://localhost:8000/github/${encodeURIComponent(username)}/analytics`).catch(() => null),
        fetch(`http://localhost:8000/github/${encodeURIComponent(username)}/contributions`).catch(() => null),
      ]);

      // Handle analytics data (PR breakdown, collaboration, core metrics, dev score)
      if (resAnalytics && resAnalytics.ok) {
        const aData = await resAnalytics.json();
        if (aData && aData.prBreakdown) {
          setAnalytics(aData);
        }
      }

      // Handle contributions & heatmap data
      if (resContrib && resContrib.ok) {
        const cData = await resContrib.json();
        const weeks = cData.weeks || [];
        if (Array.isArray(weeks) && weeks.length > 0) {
          const last26Weeks = weeks.slice(-26);
          const cells: HeatmapDay[] = [];
          last26Weeks.forEach((w: any) => {
            (w.days || []).forEach((d: any) => {
              let lvl: string | null = null;
              if (d.level === 1) lvl = "l1";
              else if (d.level === 2) lvl = "l2";
              else if (d.level === 3) lvl = "l3";
              else if (d.level >= 4) lvl = "l4";
              cells.push({ date: d.date, count: d.count || 0, level: lvl });
            });
          });
          if (cells.length > 0) {
            setRealHeatmap(cells);
          }
        }
      }

      // Handle language data
      if (resLang && resLang.ok) {
        const data = await resLang.json();
        if (Array.isArray(data)) {
          setskill(data);
        }
      }

      // Handle impact/repos data (extracts best4 array or array directly)
      if (resImpact && resImpact.ok) {
        const idata = await resImpact.json();
        const repos = Array.isArray(idata) ? idata : idata?.best4;
        if (Array.isArray(repos)) {
          setirepo(repos);
        }
      }

      // Handle activity data
      if (resActivity && resActivity.ok) {
        const data = await resActivity.json();
        if (Array.isArray(data)) {
          setActivities(data);
        }
      }
    } catch (error) {
      console.error("Error fetching modal data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [username]);



  const handleCopyPrompt = () => {
    const text = `Write Python code to fetch all these GitHub API endpoints for user '${username}' and compute the developer score and commit quality metrics shown in the dashboard.`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md overflow-y-auto"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className="relative w-full max-w-4xl bg-[#0d0f16] text-zinc-100 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden my-auto max-h-[90vh] flex flex-col border border-white/[0.08] font-sans"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={SPRING_TRANSITION}
        onMouseDown={(e) => e.stopPropagation()}
      >
          {/* Modal Header Bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07] bg-[#0d0f16]/95 backdrop-blur-md sticky top-0 z-20">
            <div className="flex items-center gap-3">
              <img
                src="/favicon.svg"
                alt="Profilens"
                className="w-8 h-8 rounded-lg shadow-[0_0_20px_rgba(139,149,255,0.3)]"
              />
              <div>
                <h1 className="font-semibold text-[15px] text-zinc-100 tracking-tight flex items-center gap-2">
                  Profilens Impact Report
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => fetchData()}
                disabled={loading}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#141722] hover:bg-[#1a1e2c] text-zinc-200 text-xs font-medium transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                title="Fetch latest GitHub data and metrics"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#8b95ff]" : "text-zinc-400"}`} />
                <span>{loading ? "Syncing..." : "Sync Data"}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-white/[0.06] text-zinc-400 hover:text-zinc-100 transition-all cursor-pointer"
                title="Close (Esc)"
              >
                <kbd className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-zinc-400">
                  ESC
                </kbd>
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Dashboard Body */}
          <div className="overflow-y-auto p-5 sm:p-6 space-y-5 custom-modal-scrollbar text-zinc-200 bg-[#090a0f]">
            {/* 1. Profile Header Top Card */}
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 p-4 sm:p-5 bg-[#11131b] border border-white/[0.08] rounded-xl">
              <div className="relative shrink-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border border-white/15 ring-4 ring-[#8b95ff]/10"
                    onError={(e: any) => {
                      e.target.style.display = "none";
                      if (e.target.nextSibling) e.target.nextSibling.style.display = "flex";
                    }}
                  />
                ) : null}
                <div
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#8b95ff]/15 border border-[#8b95ff]/30 flex items-center justify-center font-bold text-lg sm:text-xl text-[#8b95ff] shrink-0"
                  style={{ display: avatarUrl ? "none" : "flex" }}
                >
                  {username.substring(0, 2).toUpperCase()}
                </div>
              </div>

              <div className="flex-1 min-w-0 text-center sm:text-left">
                <div className="font-bold text-lg sm:text-xl text-white tracking-tight">
                  {displayName}
                  {displayName !== username && (
                    <span className="text-xs font-mono font-normal text-zinc-400 ml-2">@{username}</span>
                  )}
                </div>
                <div className="flex flex-wrap justify-center sm:justify-start gap-3 mt-1.5 text-xs text-zinc-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-zinc-500" /> {location}
                  </span>

                  <span className="flex items-center gap-1 text-emerald-400 font-medium">
                    <Briefcase className="w-3.5 h-3.5 text-emerald-400" /> {hireableStatus}
                  </span>
                </div>
              </div>

              <div className="text-center px-4 py-2 bg-[#0d0f16] border border-white/[0.08] rounded-xl shrink-0">
                <div className="text-2xl font-bold text-[#8b95ff] font-mono tracking-tight">
                  {devScore}
                </div>
                <div className="text-[11px] text-zinc-500 font-medium">Dev score</div>
              </div>
            </div>

            {/* 2. Badges Earned */}
            <div className="flex flex-wrap gap-2">
              {analytics?.badges && analytics.badges.length > 0 ? (
                analytics.badges.filter((b) => b.earned).map((b) => {
                  let icon = <Check className="w-3.5 h-3.5" />;
                  let styleClass = "bg-emerald-500/10 border-emerald-500/20 text-emerald-300";
                  if (b.id === "polyglot") {
                    icon = <Code2 className="w-3.5 h-3.5" />;
                    styleClass = "bg-[#8b95ff]/10 border-[#8b95ff]/25 text-[#a5adff]";
                  } else if (b.id === "collaborator") {
                    icon = <Users className="w-3.5 h-3.5" />;
                    styleClass = "bg-purple-500/10 border-purple-500/20 text-purple-300";
                  } else if (b.id === "docs") {
                    icon = <FileText className="w-3.5 h-3.5" />;
                    styleClass = "bg-amber-500/10 border-amber-500/20 text-amber-300";
                  } else if (b.id === "pr_merge") {
                    icon = <GitPullRequest className="w-3.5 h-3.5" />;
                    styleClass = "bg-emerald-500/10 border-emerald-500/20 text-emerald-300";
                  }
                  return (
                    <span
                      key={b.id}
                      className={`text-xs px-2.5 py-1 rounded-md border flex items-center gap-1.5 font-medium ${styleClass}`}
                    >
                      {icon} {b.name}
                    </span>
                  );
                })
              ) : (
                <>
                  <span className="text-xs px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5" /> Consistent committer
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-md bg-[#8b95ff]/10 border border-[#8b95ff]/25 text-[#a5adff] flex items-center gap-1.5 font-medium">
                    <Code2 className="w-3.5 h-3.5" /> Polyglot ({skill.length || 5} langs)
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-300 flex items-center gap-1.5 font-medium">
                    <Users className="w-3.5 h-3.5" /> Active collaborator
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-center gap-1.5 font-medium">
                    <FileText className="w-3.5 h-3.5" /> Docs writer
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 flex items-center gap-1.5 font-medium">
                    <GitPullRequest className="w-3.5 h-3.5" /> High PR merge rate
                  </span>
                </>
              )}
            </div>

            {/* 3. Core Metrics Section */}
            <div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                <div className="bg-[#11131b] border border-white/[0.08] rounded-lg p-3">
                  <div className="text-xs text-zinc-400 mb-1 flex items-center gap-1.5">
                    <GitCommit className="w-3.5 h-3.5 text-[#8b95ff]" /> Commits / mo
                  </div>
                  <div className="text-xl font-bold text-white font-mono">
                    {analytics?.coreMetrics?.commitsPerMonth ?? 127}
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">
                    {analytics?.coreMetrics?.commitsSubtitle ?? "avg last 6 months"}
                  </div>
                </div>

                <div className="bg-[#11131b] border border-white/[0.08] rounded-lg p-3">
                  <div className="text-xs text-zinc-400 mb-1 flex items-center gap-1.5">
                    <GitPullRequest className="w-3.5 h-3.5 text-purple-400" /> PR merge rate
                  </div>
                  <div className="text-xl font-bold text-white font-mono">
                    {analytics?.coreMetrics?.prMergeRate != null ? `${analytics.coreMetrics.prMergeRate}%` : "0"}
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">
                    {analytics?.coreMetrics?.prMergeSubtitle ?? "0 of 0 merged"}
                  </div>
                </div>

                <div className="bg-[#11131b] border border-white/[0.08] rounded-lg p-3">
                  <div className="text-xs text-zinc-400 mb-1 flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-amber-400" /> Stars earned
                  </div>
                  <div className="text-xl font-bold text-white font-mono">
                    {analytics?.coreMetrics?.starsEarned ?? "1.4k"}
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">
                    {analytics?.coreMetrics?.starsSubtitle ?? "across 18 repos"}
                  </div>
                </div>

                <div className="bg-[#11131b] border border-white/[0.08] rounded-lg p-3">
                  <div className="text-xs text-zinc-400 mb-1 flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-orange-400" /> Streak
                  </div>
                  <div className="text-xl font-bold text-white font-mono">
                    {analytics?.coreMetrics?.streak ?? "34d"}
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">
                    {analytics?.coreMetrics?.streakSubtitle ?? "current run"}
                  </div>
                </div>

                <div className="bg-[#11131b] border border-white/[0.08] rounded-lg p-3">
                  <div className="text-xs text-zinc-400 mb-1 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-cyan-400" /> Reviews given
                  </div>
                  <div className="text-xl font-bold text-white font-mono">
                    {analytics?.coreMetrics?.reviewsGiven ?? 68}
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">
                    {analytics?.coreMetrics?.reviewsSubtitle ?? "last 90 days"}
                  </div>
                </div>

                <div className="bg-[#11131b] border border-white/[0.08] rounded-lg p-3">
                  <div className="text-xs text-zinc-400 mb-1 flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5 text-emerald-400" /> Lines added
                  </div>
                  <div className="text-xl font-bold text-white font-mono">
                    {analytics?.coreMetrics?.linesAdded ?? "48k"}
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">
                    {analytics?.coreMetrics?.linesAddedSubtitle ?? "net positive delta"}
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Row 2: Heatmap + Language Depth */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Heatmap Card */}
              <div className="bg-[#11131b] border border-white/[0.08] rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-zinc-300 mb-3 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-zinc-400" />
                    Contribution heatmap — last 6 months
                  </div>

                  <div className="grid grid-cols-[repeat(26,minmax(0,1fr))] gap-1">
                    {(realHeatmap || fallbackHeatmapData).map((cell, idx) => {
                      let bgStyle = { backgroundColor: "#181b26" }; // dark surface-0 default
                      if (cell.level === "l1") bgStyle = { backgroundColor: "#1e3a2f" };
                      if (cell.level === "l2") bgStyle = { backgroundColor: "#266041" };
                      if (cell.level === "l3") bgStyle = { backgroundColor: "#2ea053" };
                      if (cell.level === "l4") bgStyle = { backgroundColor: "#39d353" };

                      return (
                        <div
                          key={idx}
                          className="h-2.5 rounded-[2px] border border-white/[0.04] transition-all hover:scale-125 hover:z-10 cursor-pointer"
                          style={bgStyle}
                          title={cell.date ? `${cell.count || 0} contributions on ${cell.date}` : `Day ${idx + 1}`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 mt-3 pt-2 border-t border-white/[0.06]">
                  <span>Less</span>
                  <div className="w-2.5 h-2.5 rounded-[2px] bg-[#181b26] border border-white/[0.05]" />
                  <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: "#1e3a2f" }} />
                  <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: "#266041" }} />
                  <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: "#2ea053" }} />
                  <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: "#39d353" }} />
                  <span>More</span>
                </div>

              </div>
              {/* Language Depth Card */}

              <div className="bg-[#11131b] border border-white/[0.08] rounded-xl p-4">
                <div className="text-xs font-semibold text-zinc-300 mb-3 flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-zinc-400" />
                  Language Used
                </div>


                {skill && skill.length > 0 ? (
                  [...skill]
                    .sort((a, b) => Number(b.percentage) - Number(a.percentage))
                    .map((item) => (
                      <div key={item.skill} className="space-y-2.5 my-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="w-16 font-medium text-zinc-300 truncate" title={item.skill}>{item.skill}</span>
                          <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-[#8b95ff]" style={{ width: `${item.percentage}%` }} />
                          </div>
                          <span className="w-8 text-right font-mono text-[13px] text-zinc-400">{parseInt(String(item.percentage))}%</span>
                        </div>
                      </div>
                    ))
                ) : (
                  <div className="text-xs text-zinc-500 py-2 font-medium">No language breakdown available yet.</div>
                )}


              </div>
            </div>

            {/* 5. Row 3: PR Breakdown + Commit Quality */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* PR Breakdown Card */}
              <div className="bg-[#11131b] border border-white/[0.08] rounded-xl p-4">
                <div className="text-xs font-semibold text-zinc-300 mb-3 flex items-center gap-2">
                  <GitPullRequest className="w-4 h-4 text-zinc-400" />
                  PR breakdown
                </div>

                <div className="grid grid-cols-3 gap-2 text-center py-2 bg-[#0d0f16] border border-white/[0.06] rounded-lg mb-3">
                  <div>
                    <div className="text-xl font-bold text-emerald-400 font-mono">
                      {analytics?.prBreakdown?.merged ?? 42}
                    </div>
                    <div className="text-[10px] text-zinc-500">merged</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-[#8b95ff] font-mono">
                      {analytics?.prBreakdown?.open ?? 4}
                    </div>
                    <div className="text-[10px] text-zinc-500">open</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-zinc-400 font-mono">
                      {analytics?.prBreakdown?.closed ?? 2}
                    </div>
                    <div className="text-[10px] text-zinc-500">closed</div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-zinc-400">
                  <div className="flex justify-between">
                    <span>Avg review cycles</span>
                    <strong className="font-mono text-zinc-100">
                      {analytics?.prBreakdown?.avgReviewCycles ?? "1.4"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg time to merge</span>
                    <strong className="font-mono text-zinc-100">
                      {analytics?.prBreakdown?.avgTimeToMerge ?? "18h"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Reviews on others' PRs</span>
                    <strong className="font-mono text-zinc-100">
                      {analytics?.prBreakdown?.reviewsOnOthers ?? "68"}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Commit Quality Card */}
              <div className="bg-[#11131b] border border-white/[0.08] rounded-xl p-4">
                <div className="text-xs font-semibold text-zinc-300 mb-3 flex items-center gap-2">
                  <Pencil className="w-4 h-4 text-zinc-400" />
                  Commit message quality
                </div>

                <div className="space-y-2.5">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-400">Descriptive messages</span>
                      <span className="font-mono text-[11px] text-zinc-400">
                        {analytics?.commitQuality?.descriptiveMessages ?? 82}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <div className="h-full bg-[#8b95ff] rounded-full transition-all duration-500" style={{ width: `${analytics?.commitQuality?.descriptiveMessages ?? 82}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-400">Uses conventional commits</span>
                      <span className="font-mono text-[11px] text-zinc-400">
                        {analytics?.commitQuality?.conventionalCommits ?? 71}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <div className="h-full bg-[#8b95ff] rounded-full transition-all duration-500" style={{ width: `${analytics?.commitQuality?.conventionalCommits ?? 71}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-400">Avg message length</span>
                      <span className="font-mono text-[11px] text-zinc-400">
                        {analytics?.commitQuality?.avgMessageLength ?? "52 chars"}
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <div className="h-full bg-[#8b95ff] rounded-full transition-all duration-500" style={{ width: "65%" }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-400">References issues/PRs</span>
                      <span className="font-mono text-[11px] text-zinc-400">
                        {analytics?.commitQuality?.referencesIssues ?? 48}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <div className="h-full bg-[#8b95ff] rounded-full transition-all duration-500" style={{ width: `${analytics?.commitQuality?.referencesIssues ?? 48}%` }} />
                    </div>
                  </div>
                </div>

                <div className="mt-3 p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-lg text-xs flex items-center gap-1.5 font-medium">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  {analytics?.commitQuality?.hygieneRating ?? "Above average commit hygiene"}
                </div>
              </div>
            </div>

            {/* 6. Top Repositories */}
            <div>
              <div className="bg-[#11131b] border border-white/[0.08] rounded-xl p-4">
                <div className="text-xs font-semibold text-zinc-300 mb-3 flex items-center gap-2">
                  <Folder className="w-4 h-4 text-zinc-400" />
                  Owned repos by impact
                </div>
                {irepo && irepo.length > 0 ? (
                  <div className="divide-y divide-white/[0.06] text-xs">
                    {irepo.map((item, idx) => (
                      <div key={item.name || idx} className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <div>
                          <div className="font-semibold text-zinc-100">{item.name}</div>
                          <div className="text-[11px] text-zinc-500">
                            {item.language || "Code"} · {item.updated_at ? `Updated ${new Date(item.updated_at).toLocaleDateString()}` : "Active"}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-zinc-400 text-[11px] font-mono">
                          {item.impact_score !== undefined && (
                            <span className="flex items-center gap-1 text-[#a5adff] font-semibold bg-[#8b95ff]/10 border border-[#8b95ff]/25 px-1.5 py-0.5 rounded text-[10px]" title="Impact Score">
                              Score {item.impact_score}
                            </span>
                          )}
                          <span className="flex items-center gap-1" title="Stars">
                            <Star className="w-3 h-3 text-amber-400" /> {item.stargazers_count ?? 0}
                          </span>
                          <span className="flex items-center gap-1" title="Forks">
                            <GitFork className="w-3 h-3 text-zinc-500" /> {item.forks_count ?? 0}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-zinc-500 py-2">No repositories yet</div>
                )}
              </div>
            </div>

            {/* 7. Row 4: Recent Activity + Collaboration Signals */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Recent Activity Card */}
              <div className="bg-[#11131b] border border-white/[0.08] rounded-xl p-4">
                <div className="text-xs font-semibold text-zinc-300 mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-zinc-400" />
                  Recent activity
                </div>

                <div className="space-y-3 text-xs">
                  {Activities.map((act, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <span className={`w-2 h-2 rounded-full mt-1 shrink-0 ${act.color === 'emerald' ? 'bg-emerald-400' :
                        act.color === 'purple' ? 'bg-purple-400' : 'bg-[#8b95ff]'
                        }`} />
                      <div className="flex-1 text-zinc-300">{act.text}</div>
                      <span className="text-[10px] text-zinc-500 font-mono whitespace-nowrap">{act.time}</span>
                    </div>
                  ))}
                  {Activities.length === 0 && (
                    <div className="text-xs text-zinc-500 py-1">No recent activity</div>
                  )}
                </div>
              </div>

              {/* Collaboration Signals Card */}
              <div className="bg-[#11131b] border border-white/[0.08] rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-zinc-300 mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4 text-zinc-400" />
                    Collaboration signals
                  </div>

                  <div className="space-y-2 text-xs divide-y divide-white/[0.06]">
                    <div className="flex justify-between pt-1">
                      <span className="text-zinc-400">Team repos (multi-contributor)</span>
                      <strong className="font-mono text-zinc-100">
                        {analytics?.collaborationSignals?.teamRepos ?? "7 of 18"}
                      </strong>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-400">PRs opened in others' repos</span>
                      <strong className="font-mono text-zinc-100">
                        {analytics?.collaborationSignals?.prsInOthersRepos ?? 14}
                      </strong>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-400">Issue comments (non-author)</span>
                      <strong className="font-mono text-zinc-100">
                        {analytics?.collaborationSignals?.issueComments ?? 38}
                      </strong>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-400">Forks of others' work</span>
                      <strong className="font-mono text-zinc-100">
                        {analytics?.collaborationSignals?.forksOfOthers ?? 22}
                      </strong>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-400">Repos with wiki / discussions</span>
                      <strong className="font-mono text-zinc-100">
                        {analytics?.collaborationSignals?.wikiOrDiscussions ?? 5}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="mt-3 p-2 bg-purple-500/10 border border-purple-500/20 text-purple-300 rounded-lg text-xs flex items-center gap-1.5 font-medium">
                  <Award className="w-4 h-4 text-purple-400 shrink-0" />
                  {analytics?.collaborationSignals?.badgeTitle ?? "Strong open-source citizen profile"}
                </div>
              </div>
            </div>

            {/* 9. Action Button */}
            <div className="pt-1 flex justify-end">
            </div>
          </div>
        </motion.div>
    </div>
  );
};

export default Modal;
