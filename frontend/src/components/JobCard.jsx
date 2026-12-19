import { motion, AnimatePresence } from "framer-motion";
import { Building2, IndianRupee, CheckCircle, Zap, Users, Star } from "lucide-react";
import { useState } from "react";
import api from "../lib/axios";
import { formatCTC } from "../lib/utils";

export default function JobCard({ job, index = 0, studentCgpa = 0 }) {
  const [applied, setApplied]   = useState(job.already_applied || false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);

  const isHighMatch = (job.match_score ?? 0) >= 90;
  const isGoodMatch = (job.match_score ?? 0) >= 60;
  const isEligible  = studentCgpa >= (job.min_cgpa ?? 0);

  const handleApply = async () => {
    if (applied || loading || !isEligible) return;
    setApplied(true); // Optimistic update
    setLoading(true);
    setError(null);
    try {
      await api.post(`/applications/${job.job_id}/apply`);
    } catch (err) {
      setApplied(false); // Revert
      setError(err.response?.data?.detail || "Failed to apply");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`relative glass rounded-2xl p-5 flex flex-col gap-3 cursor-default overflow-hidden
        transition-shadow duration-300
        ${isHighMatch ? "border-indigo-500/50 glow-indigo" : ""}
      `}
    >
      {/* Subtle gradient bg for high-match cards */}
      {isHighMatch && (
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
      )}

      {/* Top Match Badge */}
      {isHighMatch && (
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute -top-px -right-px bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[10px] font-syne font-bold px-2.5 py-1 rounded-bl-xl rounded-tr-xl flex items-center gap-1"
        >
          <Star size={9} fill="white" /> Top Match
        </motion.div>
      )}

      {/* Company + Score row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-syne font-bold text-base leading-tight truncate" style={{ color: "var(--text-primary)" }}>
            {job.title}
          </h3>
          <div className="flex items-center gap-1.5 mt-1" style={{ color: "var(--text-muted)" }}>
            <Building2 size={12} />
            <span className="text-xs truncate">{job.company_name}</span>
          </div>
        </div>

        {/* Match score badge */}
        <div className={`flex-shrink-0 text-xs font-bold px-2.5 py-1.5 rounded-xl text-white ${
          (job.match_score ?? 0) >= 90 ? "match-high" :
          (job.match_score ?? 0) >= 60 ? "match-medium" :
          "match-low"
        }`}>
          {job.match_score != null ? `${job.match_score}%` : "—"}
        </div>
      </div>

      {/* CTC */}
      <div className="flex items-center gap-1.5 text-emerald-400 text-sm font-semibold">
        <IndianRupee size={13} />
        <span>{formatCTC(job.total_ctc ?? job.base_pay ?? 0)} LPA</span>
        {job.perks && <span className="text-xs font-normal ml-1" style={{ color: "var(--text-subtle)" }}>+ perks</span>}
      </div>

      {/* Drive & applicants */}
      <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-subtle)" }}>
        <span className="truncate">{job.drive_name}</span>
        <span className="flex items-center gap-1 flex-shrink-0">
          <Users size={11} />
          {job.application_count ?? 0}
        </span>
      </div>

      {/* CGPA requirement */}
      {job.min_cgpa > 0 && (
        <div className={`text-xs ${isEligible ? "text-emerald-400" : "text-rose-400"}`}>
          Min CGPA: {job.min_cgpa} {isEligible ? "✓" : "✗ Ineligible"}
        </div>
      )}

      {/* Error toast */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-1.5"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Apply button */}
      <motion.button
        onClick={handleApply}
        disabled={!isEligible || applied}
        whileTap={{ scale: 0.95 }}
        className={`mt-auto flex items-center justify-center gap-2 text-sm font-medium px-4 py-2.5 rounded-xl transition-all duration-300 w-full
          ${applied
            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 cursor-default"
            : isEligible
              ? "bg-indigo-600 text-white hover:bg-indigo-500 glow-indigo"
              : "opacity-40 cursor-not-allowed glass border"
          }`}
      >
        <AnimatePresence mode="wait">
          {applied ? (
            <motion.span
              key="applied"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1.5"
            >
              <CheckCircle size={14} /> Applied
            </motion.span>
          ) : (
            <motion.span
              key="apply"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-1.5"
            >
              <Zap size={13} /> Apply Now
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </motion.div>
  );
}
