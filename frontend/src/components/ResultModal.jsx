import { useEffect } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { RotateCw, Check } from "lucide-react";

export default function ResultModal({
  winner,
  remainingCount,
  onAccept,
  onSpinAgain,
}) {
  useEffect(() => {
    confetti({
      particleCount: 60,
      spread: 72,
      origin: { y: 0.56 },
      colors: ["#C6F432", "#EDEDEF", "#8A8A93"],
      ticks: 170,
      scalar: 0.88,
    });
  }, [winner]);

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onAccept}
    >
      <motion.div
        className="result-card"
        initial={{ opacity: 0, scale: 0.88, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 10 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="result-eyebrow">The wheel has spoken</span>
        <h2 className="result-winner">{winner}</h2>
        <p className="result-sub">
          {remainingCount === 0
            ? "Last option settled · wheel complete"
            : remainingCount === 1
            ? "Removed from wheel · 1 option left"
            : `Removed from wheel · ${remainingCount} options left`}
        </p>

        <div className="result-actions">
          <button className="btn btn-primary" onClick={onAccept}>
            <Check size={16} />
            Accept
          </button>
          {remainingCount > 0 && (
            <button className="btn btn-ghost" onClick={onSpinAgain}>
              <RotateCw size={16} />
              Spin next
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
