import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, RefreshCw } from "lucide-react";

import {
  fetchLists,
  createList,
  updateList,
  deleteList,
  spinList,
  resetList,
} from "./api";
import { playWinChime, unlockAudio } from "./utils/sound";
import TopBar from "./components/TopBar";
import Wheel, { computeWedgeAngles } from "./components/Wheel";
import RecentDock from "./components/RecentDock";
import ResultModal from "./components/ResultModal";
import ListModal from "./components/ListModal";
import OptionsDrawer from "./components/OptionsDrawer";

export default function App() {
  const [lists, setLists] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [muted, setMuted] = useState(false);

  // Wheel & Result state
  const [rotation, setRotation] = useState(0);
  const [spinId, setSpinId] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinningOptions, setSpinningOptions] = useState(null);
  const [pendingResult, setPendingResult] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [highlightedWinner, setHighlightedWinner] = useState(null);

  // Modals state
  const [modalMode, setModalMode] = useState(null); // null | "create" | "edit"
  const [showOptionsDrawer, setShowOptionsDrawer] = useState(false);

  const activeList = lists.find((l) => l.id === activeId) || null;
  const eliminatedSet = new Set(activeList?.eliminated || []);
  const remainingOptions = activeList
    ? activeList.options.filter((o) => !eliminatedSet.has(o.name))
    : [];

  // Keep spun pool visible on wheel while spinning & during result modal
  const displayedOptions = spinningOptions || remainingOptions;

  async function loadLists() {
    setLoading(true);
    setError("");
    try {
      const res = await fetchLists();
      setLists(res.data);
      if (res.data.length > 0) {
        setActiveId((prev) =>
          res.data.some((l) => l.id === prev) ? prev : res.data[0].id
        );
      } else {
        setActiveId(null);
      }
    } catch {
      setError("Server offline — make sure backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLists();
  }, []);

  function handleSelectList(id) {
    if (isSpinning) return;
    setActiveId(id);
    setHighlightedWinner(null);
    setShowResult(false);
    setSpinningOptions(null);
  }

  function applyPendingElimination() {
    if (!pendingResult || !activeList) return;
    setLists((prev) =>
      prev.map((l) =>
        l.id === activeList.id
          ? {
              ...l,
              eliminated: pendingResult.eliminated,
              history: pendingResult.history,
            }
          : l
      )
    );
    setSpinningOptions(null);
    setHighlightedWinner(null);
    setPendingResult(null);
  }

  async function handleSpin(overrideOptions = null) {
    if (!activeList || isSpinning) return;
    const pool = overrideOptions || remainingOptions;
    if (pool.length === 0) return;

    setError("");
    setShowResult(false);
    setHighlightedWinner(null);
    unlockAudio();

    try {
      const result = await spinList(activeList.id);

      const wedges = computeWedgeAngles(pool);
      const winningWedge =
        wedges.find((w) => w.name === result.winner) || wedges[0];

      const jitter = (Math.random() - 0.5) * winningWedge.sweep * 0.35;
      const targetAngle = (360 - (winningWedge.midAngle + jitter) + 360) % 360;
      const currentMod = ((rotation % 360) + 360) % 360;
      const delta = (targetAngle - currentMod + 360) % 360;
      const extraTurns = 4 * 360;

      setSpinningOptions(pool);
      setPendingResult({
        winner: result.winner,
        eliminated: result.eliminated,
        remainingCount: result.remainingCount,
        history: result.history,
      });
      setIsSpinning(true);
      setRotation((prev) => prev + extraTurns + delta);
      setSpinId((id) => id + 1);
    } catch (err) {
      setError(err.message || "Failed to spin the wheel.");
    }
  }

  function handleSpinComplete() {
    setIsSpinning(false);
    if (!pendingResult || !activeList) return;

    playWinChime(muted);
    setLists((prev) =>
      prev.map((l) =>
        l.id === activeList.id ? { ...l, history: pendingResult.history } : l
      )
    );
    setHighlightedWinner(pendingResult.winner);
    // Brief pause so user sees the winning wedge glow lime before Result Modal opens
    setTimeout(() => {
      setShowResult(true);
    }, 360);
  }

  function handleAcceptResult() {
    setShowResult(false);
    applyPendingElimination();
  }

  function handleSpinNext() {
    if (!pendingResult || !activeList) return;
    const nextEliminated = new Set(pendingResult.eliminated);
    const nextPool = activeList.options.filter((o) => !nextEliminated.has(o.name));
    setShowResult(false);
    applyPendingElimination();
    if (nextPool.length > 0) {
      handleSpin(nextPool);
    }
  }

  async function handleResetWheel() {
    if (!activeList || isSpinning) return;
    try {
      const res = await resetList(activeList.id);
      setLists((prev) =>
        prev.map((l) => (l.id === activeList.id ? res.data : l))
      );
      setSpinningOptions(null);
      setHighlightedWinner(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveList(payload) {
    if (modalMode === "create") {
      const res = await createList(payload);
      setLists((prev) => [...prev, res.data]);
      setActiveId(res.data.id);
      setHighlightedWinner(null);
      setSpinningOptions(null);
    } else if (modalMode === "edit" && activeList) {
      const res = await updateList(activeList.id, payload);
      setLists((prev) =>
        prev.map((l) => (l.id === activeList.id ? res.data : l))
      );
      setHighlightedWinner(null);
      setSpinningOptions(null);
    }
  }

  async function handleDeleteList(targetId) {
    const idToDelete = targetId ?? activeList?.id;
    if (!idToDelete || isSpinning) return;
    try {
      await deleteList(idToDelete);
      const remaining = lists.filter((l) => l.id !== idToDelete);
      setLists(remaining);
      if (idToDelete === activeId) {
        setActiveId(remaining[0]?.id ?? null);
        setHighlightedWinner(null);
        setSpinningOptions(null);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  // Keyboard shortcuts: Space to spin, Escape to close open modals
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") {
        if (showResult) {
          handleAcceptResult();
        } else if (showOptionsDrawer) {
          setShowOptionsDrawer(false);
        }
        return;
      }

      if (
        e.code === "Space" &&
        !modalMode &&
        !showResult &&
        !showOptionsDrawer &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "BUTTON"
      ) {
        e.preventDefault();
        handleSpin();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const isExhausted = activeList && displayedOptions.length === 0;

  return (
    <div className="single-stage-shell">
      <TopBar
        lists={lists}
        activeList={activeList}
        remainingCount={remainingOptions.length}
        isSpinning={isSpinning}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        onSelectList={handleSelectList}
        onNewList={() => setModalMode("create")}
        onViewOptions={() => setShowOptionsDrawer(true)}
        onEditList={() => setModalMode("edit")}
        onResetWheel={handleResetWheel}
        onDeleteList={handleDeleteList}
      />

      <main className="hero-stage">
        {loading ? (
          <div className="stage-stack">
            <div
              className="skeleton"
              style={{ width: 400, height: 400, borderRadius: "50%" }}
            />
            <div
              className="skeleton"
              style={{ width: 150, height: 48, borderRadius: 999 }}
            />
          </div>
        ) : !activeList ? (
          <div className="empty-hero">
            <h1 className="empty-brand">
              SpinOff<span className="empty-brand-dot">.</span>
            </h1>
            <p className="empty-sub">
              Add your options, spin the wheel, and eliminate choices until one
              winner remains.
            </p>
            <button
              className="btn btn-primary btn-spin-clean"
              onClick={() => setModalMode("create")}
            >
              Create your first list
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeList.id}
              className="stage-stack"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.22 }}
            >
              {isExhausted ? (
                <div className="exhausted-card">
                  <span className="result-eyebrow">Round Complete</span>
                  <h2 className="exhausted-title">All options picked</h2>
                  <p className="result-sub">
                    Every item in &ldquo;{activeList.title}&rdquo; has been
                    eliminated.
                  </p>
                  <button
                    className="btn btn-primary btn-spin-clean"
                    onClick={handleResetWheel}
                  >
                    <RotateCcw size={16} />
                    Reset wheel
                  </button>
                </div>
              ) : (
                <>
                  <Wheel
                    options={displayedOptions}
                    rotation={rotation}
                    spinId={spinId}
                    isSpinning={isSpinning}
                    highlightedWinner={highlightedWinner}
                    muted={muted}
                    onSpinComplete={handleSpinComplete}
                    onWheelClick={() => setShowOptionsDrawer(true)}
                  />

                  <motion.button
                    className="btn btn-primary btn-spin-clean"
                    onClick={() => handleSpin()}
                    disabled={isSpinning}
                    whileHover={!isSpinning ? { y: -1 } : undefined}
                    whileTap={!isSpinning ? { scale: 0.96 } : undefined}
                  >
                    <span>{isSpinning ? "Spinning…" : "Spin"}</span>
                    {!isSpinning && <kbd className="spin-kbd">Space</kbd>}
                  </motion.button>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {activeList && (
        <RecentDock
          history={activeList.history}
          eliminated={activeList.eliminated}
          onInspectAll={() => setShowOptionsDrawer(true)}
        />
      )}

      {/* Dramatic Result Modal */}
      <AnimatePresence>
        {showResult && pendingResult && activeList && (
          <ResultModal
            winner={pendingResult.winner}
            remainingCount={pendingResult.remainingCount}
            onAccept={handleAcceptResult}
            onSpinAgain={handleSpinNext}
          />
        )}
      </AnimatePresence>

      {/* Wheel Options Inspector Modal */}
      <AnimatePresence>
        {showOptionsDrawer && activeList && (
          <OptionsDrawer
            list={activeList}
            onClose={() => setShowOptionsDrawer(false)}
            onReset={handleResetWheel}
            onEdit={() => setModalMode("edit")}
          />
        )}
      </AnimatePresence>

      {/* Create / Edit List Modal */}
      <AnimatePresence>
        {modalMode && (
          <ListModal
            initialList={modalMode === "edit" ? activeList : null}
            onClose={() => setModalMode(null)}
            onSave={handleSaveList}
          />
        )}
      </AnimatePresence>

      {/* Error Toast */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="toast"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
          >
            <span>{error}</span>
            <button className="icon-btn" onClick={loadLists}>
              <RefreshCw size={13} />
              Retry
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
