import { motion } from "framer-motion";
import { X, RotateCcw } from "lucide-react";

export default function OptionsDrawer({
  list,
  onClose,
  onReset,
  onEdit,
}) {
  const eliminatedSet = new Set(list.eliminated || []);
  const remaining = list.options.filter((o) => !eliminatedSet.has(o.name));
  const eliminated = list.options.filter((o) => eliminatedSet.has(o.name));

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="editor-card"
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="editor-header">
          <div>
            <h3 className="editor-title">{list.title}</h3>
            <p className="drawer-sub">
              {remaining.length} remaining · {eliminated.length} eliminated
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="drawer-section">
          <div className="drawer-label">Still on the wheel ({remaining.length})</div>
          {remaining.length === 0 ? (
            <p className="empty-hint" style={{ padding: "6px 0" }}>
              Every option has been picked!
            </p>
          ) : (
            <div className="drawer-chips">
              {remaining.map((opt) => (
                <div className="drawer-row" key={opt.id || opt.name}>
                  <span className="drawer-dot active" />
                  <span className="drawer-name">{opt.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {eliminated.length > 0 && (
          <div className="drawer-section">
            <div className="drawer-label">Eliminated ({eliminated.length})</div>
            <div className="drawer-chips">
              {eliminated.map((opt) => (
                <div className="drawer-row eliminated" key={opt.id || opt.name}>
                  <span className="drawer-dot" />
                  <span className="drawer-name">{opt.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="drawer-footer">
          {eliminated.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                onReset();
                onClose();
              }}
            >
              <RotateCcw size={14} />
              Reset wheel
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onClose();
              onEdit();
            }}
          >
            Edit options
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
