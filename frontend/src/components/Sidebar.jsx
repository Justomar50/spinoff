import { motion } from "framer-motion";
import { Plus } from "lucide-react";

export default function Sidebar({
  lists,
  activeId,
  onSelect,
  onNewList,
  loading,
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-dot" />
        <span className="brand-name">Decision Roulette</span>
      </div>

      <div className="section-label">Your Lists</div>

      <nav className="list-nav" aria-label="Decision Lists">
        {loading ? (
          <>
            <div className="skeleton" style={{ height: 40 }} />
            <div className="skeleton" style={{ height: 40 }} />
            <div className="skeleton" style={{ height: 40 }} />
          </>
        ) : lists.length === 0 ? (
          <p className="empty-hint">No lists yet. Create your first one below.</p>
        ) : (
          lists.map((list) => {
            const isActive = list.id === activeId;
            const eliminatedCount = (list.eliminated || []).length;
            const remainingCount = Math.max(
              0,
              list.options.length - eliminatedCount
            );
            return (
              <button
                key={list.id}
                className={`list-item ${isActive ? "active" : ""}`}
                onClick={() => onSelect(list.id)}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-list-bar"
                    className="list-item-bar"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="list-item-title">{list.title}</span>
                <span className="list-item-count">
                  {remainingCount}/{list.options.length}
                </span>
              </button>
            );
          })
        )}
      </nav>

      <div className="sidebar-footer">
        <button className="btn btn-primary" onClick={onNewList}>
          <Plus size={16} />
          New List
        </button>
      </div>
    </aside>
  );
}
