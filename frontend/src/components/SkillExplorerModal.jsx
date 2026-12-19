import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, Star, Check, ChevronRight, Layers } from "lucide-react";
import { getSkillCategoryColor } from "../lib/utils";

/* ── Category icon map ─────────────────────────────────────────── */
const CATEGORY_ICONS = {
  Programming:    "⌨️",
  Frontend:       "🎨",
  Backend:        "⚙️",
  Database:       "🗄️",
  DevOps:         "🚀",
  Cloud:          "☁️",
  Tools:          "🔧",
  "AI/ML":        "🤖",
  "Data Science": "📊",
  "Soft Skill":   "🤝",
  General:        "📦",
};

/* ── Category accent colors (sidebar indicator) ────────────────── */
const CATEGORY_ACCENT = {
  Programming:    "#3b82f6",
  Frontend:       "#a855f7",
  Backend:        "#6366f1",
  Database:       "#f59e0b",
  DevOps:         "#f97316",
  Cloud:          "#0ea5e9",
  Tools:          "#64748b",
  "AI/ML":        "#ec4899",
  "Data Science": "#14b8a6",
  "Soft Skill":   "#10b981",
  General:        "#64748b",
};

export default function SkillExplorerModal({
  isOpen,
  onClose,
  allSkills,
  selectedSkills,
  mandatorySkills,
  onConfirm,          // (selectedSkills: Skill[], mandatorySkills: number[]) => void
}) {
  /* Local copies so user can cancel without committing */
  const [localSelected, setLocalSelected]   = useState([]);
  const [localMandatory, setLocalMandatory] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch]                 = useState("");
  const searchRef = useRef(null);

  /* Sync from parent when modal opens */
  useEffect(() => {
    if (isOpen) {
      setLocalSelected([...selectedSkills]);
      setLocalMandatory([...mandatorySkills]);
      setSearch("");
      setTimeout(() => searchRef.current?.focus(), 120);
    }
  }, [isOpen]);

  /* Derived data */
  const categories = ["All", ...Array.from(new Set(allSkills.map((s) => s.category))).sort()];

  const visibleSkills = allSkills.filter((s) => {
    const matchCat  = activeCategory === "All" || s.category === activeCategory;
    const matchName = s.skill_name.toLowerCase().includes(search.toLowerCase()) ||
                      s.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchName;
  });

  const isSelected  = (id) => localSelected.some((s) => s.skill_id === id);
  const isMandatory = (id) => localMandatory.includes(id);

  const toggleSkill = (skill) => {
    if (isSelected(skill.skill_id)) {
      setLocalSelected((p) => p.filter((s) => s.skill_id !== skill.skill_id));
      setLocalMandatory((p) => p.filter((x) => x !== skill.skill_id));
    } else {
      setLocalSelected((p) => [...p, skill]);
    }
  };

  const toggleMandatory = (e, id) => {
    e.stopPropagation();
    if (!isSelected(id)) return;
    setLocalMandatory((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : [...p, id]
    );
  };

  const handleConfirm = () => {
    onConfirm(localSelected, localMandatory);
    onClose();
  };

  const clearAll = () => {
    setLocalSelected([]);
    setLocalMandatory([]);
  };

  /* Close on Escape */
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    if (isOpen) window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        /* ── Backdrop ─────────────────────────────────────────────── */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          {/* ── Modal shell ──────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit={{ opacity: 0, scale: 0.94,    y: 16 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-4xl rounded-2xl overflow-hidden flex flex-col"
            style={{
              background: "rgba(15,23,42,0.97)",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.15)",
              maxHeight: "90vh",
            }}
          >
            {/* ─── Header ────────────────────────────────────────────── */}
            <div className="flex items-center gap-4 px-6 py-4 border-b"
                 style={{ borderColor: "rgba(255,255,255,0.08)" }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                   style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
                <Layers size={16} className="text-white" />
              </div>
              <div className="flex-1">
                <h2 className="font-syne font-bold text-lg" style={{ color: "var(--text-primary)" }}>
                  Skill Explorer
                </h2>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Browse skills by category · click to select · ★ to mark as mandatory
                </p>
              </div>

              {/* Search bar */}
              <div className="relative flex-1 max-w-xs">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                        style={{ color: "var(--text-subtle)" }} />
                <input
                  ref={searchRef}
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setActiveCategory("All"); }}
                  placeholder="Search skills…"
                  className="w-full rounded-xl pl-9 pr-3 py-2.5 text-sm border transition-all"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    borderColor: "rgba(255,255,255,0.1)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              <button onClick={onClose}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/10"
                      style={{ color: "var(--text-muted)" }}>
                <X size={16} />
              </button>
            </div>

            {/* ─── Body (sidebar + grid) ──────────────────────────────── */}
            <div className="flex flex-1 min-h-0">

              {/* Category sidebar */}
              <div className="w-44 flex-shrink-0 border-r overflow-y-auto py-3"
                   style={{ borderColor: "rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
                {categories.map((cat) => {
                  const count   = cat === "All"
                    ? allSkills.length
                    : allSkills.filter((s) => s.category === cat).length;
                  const accent  = CATEGORY_ACCENT[cat] || "#6366f1";
                  const icon    = CATEGORY_ICONS[cat]   || "📦";
                  const active  = activeCategory === cat;

                  return (
                    <button
                      key={cat}
                      onClick={() => { setActiveCategory(cat); setSearch(""); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm transition-all relative group"
                      style={{
                        color: active ? "var(--text-primary)" : "var(--text-muted)",
                        background: active ? "rgba(99,102,241,0.12)" : "transparent",
                      }}
                    >
                      {/* Active indicator */}
                      {active && (
                        <motion.span
                          layoutId="activeCat"
                          className="absolute left-0 top-1 bottom-1 w-0.5 rounded-full"
                          style={{ background: accent }}
                        />
                      )}
                      <span className="text-base leading-none">{cat === "All" ? "🗂️" : icon}</span>
                      <span className="flex-1 truncate font-medium text-xs">{cat}</span>
                      <span className="text-[10px] rounded-full px-1.5 py-0.5"
                            style={{
                              background: active ? `${accent}25` : "rgba(255,255,255,0.05)",
                              color: active ? accent : "var(--text-subtle)",
                            }}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Skill grid */}
              <div className="flex-1 overflow-y-auto p-5">
                {visibleSkills.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 gap-2">
                    <Search size={24} style={{ color: "var(--text-subtle)" }} />
                    <p className="text-sm" style={{ color: "var(--text-muted)" }}>No skills found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {visibleSkills.map((skill) => {
                      const selected  = isSelected(skill.skill_id);
                      const mandatory = isMandatory(skill.skill_id);
                      const colorCls  = getSkillCategoryColor(skill.category);

                      return (
                        <motion.button
                          key={skill.skill_id}
                          type="button"
                          onClick={() => toggleSkill(skill)}
                          whileTap={{ scale: 0.96 }}
                          className="relative flex items-start gap-2.5 rounded-xl p-3 border text-left transition-all group"
                          style={{
                            background: selected
                              ? "rgba(99,102,241,0.15)"
                              : "rgba(255,255,255,0.03)",
                            borderColor: selected
                              ? mandatory
                                ? "rgba(251,191,36,0.5)"   /* gold if mandatory */
                                : "rgba(99,102,241,0.5)"
                              : "rgba(255,255,255,0.07)",
                            boxShadow: selected
                              ? mandatory
                                ? "0 0 0 1px rgba(251,191,36,0.2)"
                                : "0 0 0 1px rgba(99,102,241,0.1)"
                              : "none",
                          }}
                        >
                          {/* Checkbox indicator */}
                          <span className="w-4 h-4 rounded flex-shrink-0 flex items-center justify-center mt-0.5 border transition-all"
                                style={{
                                  background: selected ? "#6366f1" : "transparent",
                                  borderColor: selected ? "#6366f1" : "rgba(255,255,255,0.2)",
                                }}>
                            {selected && <Check size={10} className="text-white" strokeWidth={3} />}
                          </span>

                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold truncate"
                               style={{ color: selected ? "var(--text-primary)" : "var(--text-muted)" }}>
                              {skill.skill_name}
                            </p>
                            <p className="text-[10px] mt-0.5 truncate"
                               style={{ color: "var(--text-subtle)" }}>
                              {skill.category}
                            </p>
                          </div>

                          {/* Mandatory star — only visible when selected */}
                          {selected && (
                            <button
                              type="button"
                              onClick={(e) => toggleMandatory(e, skill.skill_id)}
                              title={mandatory ? "Remove mandatory" : "Mark as mandatory"}
                              className="absolute top-2 right-2 transition-all"
                              style={{ color: mandatory ? "#fbbf24" : "rgba(255,255,255,0.25)" }}
                            >
                              <Star size={13} fill={mandatory ? "#fbbf24" : "none"} />
                            </button>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* ─── Footer ────────────────────────────────────────────── */}
            <div className="flex items-center justify-between px-6 py-4 border-t"
                 style={{ borderColor: "rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}>

              {/* Selection summary */}
              <div className="flex items-center gap-3">
                {localSelected.length === 0 ? (
                  <p className="text-sm" style={{ color: "var(--text-subtle)" }}>No skills selected</p>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-300">
                      <Check size={14} />
                      {localSelected.length} selected
                    </span>
                    {localMandatory.length > 0 && (
                      <span className="inline-flex items-center gap-1 text-xs text-amber-400">
                        <Star size={11} fill="#fbbf24" />
                        {localMandatory.length} mandatory
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={clearAll}
                      className="text-xs underline transition-colors hover:text-rose-300"
                      style={{ color: "var(--text-subtle)" }}
                    >
                      Clear all
                    </button>
                  </>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-sm border transition-all hover:bg-white/5"
                  style={{ borderColor: "rgba(255,255,255,0.1)", color: "var(--text-muted)" }}
                >
                  Cancel
                </button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleConfirm}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white transition-all"
                  style={{
                    background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                    boxShadow: "0 0 16px rgba(99,102,241,0.35)",
                    opacity: localSelected.length === 0 ? 0.6 : 1,
                  }}
                >
                  Confirm Selection
                  <ChevronRight size={14} />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
