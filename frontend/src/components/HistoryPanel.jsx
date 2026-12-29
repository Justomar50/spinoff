import { AnimatePresence, motion } from "framer-motion";

function formatRelativeTime(isoString) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString)) / 1000));
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export default function HistoryPanel({ history = [] }) {
  const recent = [...history].reverse().slice(0, 12);

  return (
    <aside className="history-panel">
      <div className="section-label">Recent Spins</div>

      <div className="history-list">
        {recent.length === 0 ? (
          <p className="empty-hint">
            No spins yet. Hit <strong>Spin</strong> to let the wheel decide.
          </p>
        ) : (
          <AnimatePresence initial={false}>
            {recent.map((item, index) => (
              <motion.div
                key={`${item.spunAt}-${index}`}
                className="history-item"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <span className="history-winner">
                  <span className="history-dot" />
                  {item.winner}
                </span>
                <span className="history-time">
                  {formatRelativeTime(item.spunAt)}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </aside>
  );
}
