import { Component, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, FolderGit2, MapPin } from "lucide-react";
import Modal from "./Modal";

class ModalErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "Failed to render impact report.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) this.props.onClose?.();
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#0d0f16] p-6 text-zinc-100 shadow-2xl">
            <h2 className="text-base font-semibold text-white">
              Could not open impact report
            </h2>
            <p className="mt-2 text-xs text-zinc-400">
              {this.state.errorMessage}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, errorMessage: "" });
                  this.props.onClose?.();
                }}
                className="rounded-xl bg-[#8b95ff] px-4 py-2 text-xs font-semibold text-[#090a0f] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function Dropdown({ user, loading }) {
  const [showModal, setShowModal] = useState(false);

  if (loading) {
    return (
      <div className="w-full min-h-[116px] rounded-2xl border border-white/[0.07] bg-[#0d0f16]/90 p-5 flex items-center gap-4 animate-pulse">
        <div className="h-12 w-12 rounded-full bg-white/[0.06] shrink-0" />
        <div className="flex-1 space-y-2.5">
          <div className="h-4 w-40 rounded bg-white/[0.07]" />
          <div className="h-3 w-72 rounded bg-white/[0.05]" />
        </div>
        <div className="h-9 w-28 rounded-xl bg-white/[0.07]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="w-full min-h-[116px] rounded-2xl border border-white/[0.07] bg-[#0d0f16]/90 px-6 py-8 flex items-center justify-center text-center">
        <p className="text-[13px] text-zinc-500">
          Type a username and press Analyze to see their impact report.
        </p>
      </div>
    );
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="w-full rounded-2xl border border-white/[0.08] bg-[#0d0f16]/95 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_12px_40px_rgba(0,0,0,0.4)]"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="h-13 w-13 rounded-full overflow-hidden border border-white/10 bg-zinc-900 shrink-0">
            <img
              className="h-full w-full object-cover"
              src={user.logo || user.avatar_url || "https://github.com/github.png"}
              alt={user.name || user.username}
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-[15px] text-zinc-100 truncate">
                {user.name || user.username}
              </span>
              <span className="font-mono text-[12px] text-zinc-500">
                @{user.username}
              </span>
            </div>

            {user.bio && (
              <p className="text-[13px] text-zinc-400 truncate mt-0.5 max-w-md">
                {user.bio}
              </p>
            )}

            <div className="flex items-center gap-4 text-[12px] text-zinc-500 mt-1.5">
              <span className="inline-flex items-center gap-1.5">
                <FolderGit2 className="h-3.5 w-3.5 text-zinc-500" />
                {user.public_repos ?? user.repo ?? 0} repos
              </span>
              {user.location && (
                <span className="inline-flex items-center gap-1.5 truncate">
                  <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                  {user.location}
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8b95ff] hover:bg-[#9aa3ff] active:scale-[0.98] px-4 py-2.5 text-[13px] font-semibold text-[#090a0f] transition-all cursor-pointer"
        >
          <span>View Report</span>
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </motion.div>

      {showModal && (
        <ModalErrorBoundary onClose={() => setShowModal(false)}>
          <Modal onClose={() => setShowModal(false)} user={user} />
        </ModalErrorBoundary>
      )}
    </>
  );
}

export default Dropdown;
