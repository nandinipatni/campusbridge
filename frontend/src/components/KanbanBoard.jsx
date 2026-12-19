import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight } from "lucide-react";
import api from "../lib/axios";

const COLUMNS = [
  { key: "applied",      label: "Applied",      color: "#64748b" },
  { key: "screening",    label: "Screening",    color: "#3b82f6" },
  { key: "interviewing", label: "Interviewing", color: "#f59e0b" },
  { key: "offered",      label: "Offered",      color: "#8b5cf6" },
  { key: "hired",        label: "Hired",        color: "#10b981" },
  { key: "rejected",     label: "Rejected",     color: "#f43f5e" },
];

function CandidateCard({ app, onMove }) {
  const nextStatuses = {
    applied: ["screening", "rejected"],
    screening: ["interviewing", "rejected"],
    interviewing: ["offered", "rejected"],
    offered: ["hired", "rejected"],
  };
  const options = nextStatuses[app.status] || [];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass rounded-xl p-3 border"
      style={{ borderColor: "var(--glass-border)" }}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>
            {app.student_name}
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {app.dept_name} · {app.current_cgpa} CGPA
          </p>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-lg font-bold text-white flex-shrink-0 ${
          app.match_score >= 90 ? "match-high" :
          app.match_score >= 60 ? "match-medium" :
          "match-low"
        }`}>
          {app.match_score}%
        </span>
      </div>

      {options.length > 0 && (
        <div className="flex gap-1.5 mt-2.5 flex-wrap">
          {options.map((s) => (
            <button
              key={s}
              onClick={() => onMove(app.application_id, s)}
              className={`text-xs px-2 py-1 rounded-lg border flex items-center gap-1 transition-all hover:opacity-90 ${
                s === "rejected"
                  ? "border-rose-500/30 text-rose-400 bg-rose-500/10 hover:bg-rose-500/20"
                  : "border-indigo-500/30 text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20"
              }`}
            >
              <ChevronRight size={10} />
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default function KanbanBoard({ jobId }) {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!jobId) return;
    setLoading(true);
    api.get(`/applications/job/${jobId}`)
      .then((r) => setApplicants(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [jobId]);

  const moveCandidate = async (applicationId, newStatus) => {
    const prev = [...applicants];
    setApplicants((apps) =>
      apps.map((a) =>
        a.application_id === applicationId ? { ...a, status: newStatus } : a
      )
    );
    try {
      await api.patch(`/applications/${applicationId}/status`, { new_status: newStatus });
    } catch {
      setApplicants(prev);
    }
  };

  const byStatus = (status) => applicants.filter((a) => a.status === status);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48" style={{ color: "var(--text-muted)" }}>
        <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-4 -mx-1 px-1">
      {COLUMNS.map((col) => {
        const cards = byStatus(col.key);
        return (
          <div
            key={col.key}
            className="flex-shrink-0 w-56 glass rounded-2xl border-t-2 p-3 flex flex-col gap-2"
            style={{ borderTopColor: col.color, borderColor: "var(--glass-border)" }}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-syne font-semibold text-xs uppercase tracking-wide" style={{ color: col.color }}>
                {col.label}
              </span>
              <span
                className="text-xs px-1.5 py-0.5 rounded-full font-medium"
                style={{ background: `${col.color}22`, color: col.color }}
              >
                {cards.length}
              </span>
            </div>
            <AnimatePresence>
              {cards.map((app) => (
                <CandidateCard key={app.application_id} app={app} onMove={moveCandidate} />
              ))}
            </AnimatePresence>
            {cards.length === 0 && (
              <div className="text-center py-6 text-xs" style={{ color: "var(--text-subtle)" }}>
                Empty
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
