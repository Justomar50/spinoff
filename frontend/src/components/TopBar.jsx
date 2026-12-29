import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  MoreHorizontal,
  Plus,
  Volume2,
  VolumeX,
  List,
  Pencil,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";

export default function TopBar({
  lists,
  activeList,
  remainingCount,
  isSpinning,
  muted,
  onToggleMute,
  onSelectList,
  onNewList,
  onViewOptions,
  onEditList,
  onResetWheel,
  onDeleteList,
}) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const switcherRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (switcherRef.current && !switcherRef.current.contains(e.target)) {
        setSwitcherOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <header className="topbar">
      {/* Left: Brand */}
      <div className="topbar-left">
        <img src="/favicon.jpg" alt="SpinOff logo" className="brand-logo" />
        <span className="brand-name">SpinOff</span>
      </div>

      {/* Center: List Switcher Pill */}
      <div className="topbar-center" ref={switcherRef}>
        {activeList ? (
          <>
            <button
              className="switcher-pill"
              onClick={() => setSwitcherOpen((v) => !v)}
              disabled={isSpinning}
            >
              <span className="switcher-title">{activeList.title}</span>
              <span className="switcher-sep">·</span>
              <span className="switcher-meta">{remainingCount} left</span>
              <ChevronDown
                size={14}
                className={`switcher-chevron ${switcherOpen ? "open" : ""}`}
              />
            </button>

            <AnimatePresence>
              {switcherOpen && (
                <motion.div
                  className="dropdown-menu switcher-dropdown"
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                >
                  <div className="dropdown-heading">Your Lists</div>
                  {lists.map((list) => {
                    const isActive = list.id === activeList.id;
                    const left = Math.max(
                      0,
                      list.options.length - (list.eliminated || []).length
                    );
                    return (
                      <div
                        key={list.id}
                        className={`dropdown-item switcher-row ${isActive ? "active" : ""}`}
                        onClick={() => {
                          onSelectList(list.id);
                          setSwitcherOpen(false);
                        }}
                        role="button"
                        tabIndex={0}
                      >
                        <span
                          className={`switcher-dot ${isActive ? "active" : ""}`}
                        />
                        <span className="switcher-item-name">{list.title}</span>
                        <span className="switcher-item-count">
                          {left}/{list.options.length}
                        </span>
                        <button
                          type="button"
                          className="switcher-delete-btn"
                          title={`Delete "${list.title}"`}
                          aria-label={`Delete ${list.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteList(list.id);
                          }}
                        >
                          <X size={13} />
                        </button>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          <span className="switcher-empty">No list selected</span>
        )}
      </div>

      {/* Right: Mute, ⋯ Menu, + New List */}
      <div className="topbar-right">
        <button
          className="topbar-icon-btn"
          onClick={onToggleMute}
          title={muted ? "Unmute tick sound" : "Mute tick sound"}
          aria-label={muted ? "Unmute sound" : "Mute sound"}
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>

        {activeList && (
          <div className="menu-anchor" ref={menuRef}>
            <button
              className="topbar-icon-btn"
              onClick={() => setMenuOpen((v) => !v)}
              disabled={isSpinning}
              aria-label="List actions"
            >
              <MoreHorizontal size={17} />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  className="dropdown-menu"
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                >
                  <button
                    className="dropdown-item"
                    onClick={() => {
                      setMenuOpen(false);
                      onViewOptions();
                    }}
                  >
                    <List size={14} />
                    View options
                  </button>
                  <button
                    className="dropdown-item"
                    onClick={() => {
                      setMenuOpen(false);
                      onEditList();
                    }}
                  >
                    <Pencil size={14} />
                    Edit list
                  </button>
                  {(activeList.eliminated || []).length > 0 && (
                    <button
                      className="dropdown-item"
                      onClick={() => {
                        setMenuOpen(false);
                        onResetWheel();
                      }}
                    >
                      <RotateCcw size={14} />
                      Reset wheel
                    </button>
                  )}
                  <div className="dropdown-divider" />
                  <button
                    className="dropdown-item danger"
                    onClick={() => {
                      setMenuOpen(false);
                      onDeleteList(activeList.id);
                    }}
                  >
                    <Trash2 size={14} />
                    Delete list
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <button
          className="btn btn-primary btn-compact"
          onClick={onNewList}
          disabled={isSpinning}
        >
          <Plus size={15} />
          New List
        </button>
      </div>
    </header>
  );
}
