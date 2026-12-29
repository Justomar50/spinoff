import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { X, Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";

export default function ListModal({ initialList, onClose, onSave }) {
  const isEditing = Boolean(initialList);
  const [title, setTitle] = useState(initialList?.title || "");
  const [options, setOptions] = useState(
    initialList?.options?.map((o) => ({ name: o.name, weight: o.weight || 1 })) || [
      { name: "", weight: 1 },
      { name: "", weight: 1 },
    ]
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const optionRefs = useRef([]);

  // Close modal with Escape key
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  function handleOptionChange(index, field, value) {
    setOptions((prev) =>
      prev.map((opt, i) => (i === index ? { ...opt, [field]: value } : opt))
    );
    if (error) setError("");
  }

  function addOption(focusNew = false) {
    const nextIndex = options.length;
    setOptions((prev) => [...prev, { name: "", weight: 1 }]);
    if (focusNew) {
      setTimeout(() => {
        optionRefs.current[nextIndex]?.focus();
      }, 20);
    }
  }

  function removeOption(index) {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== index));
  }

  function handleOptionKeyDown(e, idx) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (idx === options.length - 1) {
        addOption(true);
      } else {
        optionRefs.current[idx + 1]?.focus();
      }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanedOptions = options
      .map((o) => ({ name: o.name.trim(), weight: Number(o.weight) || 1 }))
      .filter((o) => o.name.length > 0);

    if (!title.trim()) {
      setError("Please enter a list title.");
      return;
    }
    if (cleanedOptions.length < 2) {
      setError("Please enter at least 2 options.");
      return;
    }

    // Prevent duplicate option names (case-insensitive)
    const seen = new Set();
    for (const opt of cleanedOptions) {
      const key = opt.name.toLowerCase();
      if (seen.has(key)) {
        setError(`Duplicate option: "${opt.name}". Please use unique names.`);
        return;
      }
      seen.add(key);
    }

    setSaving(true);
    setError("");
    try {
      await onSave({ title: title.trim(), options: cleanedOptions });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="editor-card"
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        autoComplete="off"
      >
        <div className="editor-header">
          <h3 className="editor-title">
            {isEditing ? "Edit List" : "New Decision List"}
          </h3>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="field">
          <label htmlFor="roulette-list-title">List Title</label>
          <input
            id="roulette-list-title"
            name="roulette-list-title"
            className="input"
            placeholder="e.g. Movie Night"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoComplete="off"
            data-form-type="other"
            autoFocus
          />
        </div>

        <div className="field">
          <label>Options (minimum 2 · press Enter to add next)</label>
          {options.map((opt, idx) => (
            <div className="option-row" key={idx}>
              <input
                ref={(el) => {
                  optionRefs.current[idx] = el;
                }}
                className="input"
                name={`roulette-choice-${idx}`}
                placeholder={`Option ${idx + 1}`}
                value={opt.name}
                onChange={(e) => handleOptionChange(idx, "name", e.target.value)}
                onKeyDown={(e) => handleOptionKeyDown(e, idx)}
                autoComplete="one-time-code"
                data-form-type="other"
                spellCheck="false"
              />
              {showAdvanced && (
                <select
                  className="weight-select"
                  value={opt.weight}
                  onChange={(e) =>
                    handleOptionChange(idx, "weight", Number(e.target.value))
                  }
                  title="Weight"
                >
                  {[1, 2, 3, 4, 5].map((w) => (
                    <option key={w} value={w}>
                      {w}x
                    </option>
                  ))}
                </select>
              )}
              {options.length > 2 && (
                <button
                  type="button"
                  className="icon-btn danger"
                  onClick={() => removeOption(idx)}
                  aria-label="Remove option"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => addOption(true)}
          >
            <Plus size={15} />
            Add Option
          </button>
        </div>

        <button
          type="button"
          className="advanced-toggle"
          onClick={() => setShowAdvanced((v) => !v)}
        >
          {showAdvanced ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          Advanced: Option Weights
        </button>

        {error && (
          <p style={{ color: "var(--danger)", fontSize: 13 }}>{error}</p>
        )}

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : isEditing ? "Save Changes" : "Create List"}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
