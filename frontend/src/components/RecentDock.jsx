import { AnimatePresence, motion } from "framer-motion";

export default function RecentDock({
  history = [],
  eliminated = [],
  onInspectAll,
}) {
  const eliminatedSet = new Set(eliminated);
  const recent = [...history].reverse().slice(0, 5);

  return (
    <footer className="recent-dock">
      <div className="recent-dock-inner">
        <span className="recent-label">Recent:</span>

        <div className="recent-chips">
          {recent.length === 0 ? (
            <span className="recent-empty">No spins yet</span>
          ) : (
            <AnimatePresence initial={false}>
              {recent.map((item, idx) => {
                const isEliminated = eliminatedSet.has(item.winner);
                return (
                  <motion.span
                    key={`${item.spunAt}-${idx}`}
                    className={`recent-chip ${isEliminated ? "eliminated" : ""}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                  >
                    {item.winner}
                  </motion.span>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        <button className="recent-link" onClick={onInspectAll}>
          Click wheel to view all
        </button>
      </div>
    </footer>
  );
}
