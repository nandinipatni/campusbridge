import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Plus, CheckCircle, X, Calendar } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import NotificationBanner from "../../components/NotificationBanner";
import api from "../../lib/axios";

const ROUND_TYPES = ["aptitude", "technical", "hr", "group_discussion", "coding"];

const statusColor = {
  upcoming:  "text-blue-400 bg-blue-400/10 border-blue-400/20",
  live:      "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  completed: "text-slate-400 bg-slate-400/10 border-slate-400/20",
  cancelled: "text-rose-400 bg-rose-400/10 border-rose-400/20",
};

export default function ManageDrive() {
  const [drives, setDrives]   = useState([]);
  const [company, setCompany] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState("");
  const [form, setForm] = useState({
    drive_name: "", start_date: "", end_date: "", venue: "",
  });
  const [rounds, setRounds] = useState([
    { round_type: "aptitude", platform: "offline", scheduled_at: "" },
  ]);

  useEffect(() => {
    Promise.all([
      api.get("/drives/company/mine").catch(() => ({ data: [] })),
      api.get("/companies/me").catch(() => ({ data: null })),
    ]).then(([dRes, cRes]) => {
      setDrives(dRes.data || []);
      setCompany(cRes.data);
      setLoading(false);
    });
  }, []);

  const addRound = () => setRounds((p) => [...p, { round_type: "technical", platform: "online", scheduled_at: "" }]);
  const removeRound = (i) => setRounds((p) => p.filter((_, idx) => idx !== i));
  const updateRound = (i, k, v) => setRounds((p) => p.map((r, idx) => idx === i ? { ...r, [k]: v } : r));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!company) { setError("No company found"); return; }
    setSubmitting(true);
    setError("");
    try {
      const res = await api.post("/drives/", {
        ...form,
        company_id: company.company_id,
        rounds,
      });
      const dRes = await api.get("/drives/company/mine");
      setDrives(dRes.data || []);
      setSuccess(true);
      setShowForm(false);
      setForm({ drive_name: "", start_date: "", end_date: "", venue: "" });
      setRounds([{ round_type: "aptitude", platform: "offline", scheduled_at: "" }]);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create drive");
    } finally { setSubmitting(false); }
  };

  const inputCls = "w-full glass rounded-xl px-4 py-3 text-sm border transition-all";
  const inputStyle = { background: "var(--glass-bg)", borderColor: "var(--glass-border)", color: "var(--text-primary)" };
  const f = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />
      <NotificationBanner />
      <main className="ml-16 flex-1 p-8 max-w-5xl page-enter">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-syne text-3xl font-bold" style={{ color: "var(--text-primary)" }}>Recruitment Drives</h1>
            <p style={{ color: "var(--text-muted)" }}>Create and manage your campus recruitment drives</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 text-white font-medium px-5 py-2.5 rounded-xl"
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
          >
            {showForm ? <X size={15} /> : <Plus size={15} />}
            {showForm ? "Cancel" : "New Drive"}
          </motion.button>
        </motion.div>

        {/* Success */}
        <AnimatePresence>
          {success && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mb-6 flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm rounded-xl px-4 py-3">
              <CheckCircle size={15} /> Drive created successfully!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Create form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: -16, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              className="overflow-hidden mb-8"
            >
              <div className="glass rounded-2xl p-7 border" style={{ borderColor: "var(--glass-border)" }}>
                <h2 className="font-syne font-bold text-lg mb-5" style={{ color: "var(--text-primary)" }}>
                  Create New Drive
                </h2>
                {error && (
                  <div className="mb-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm rounded-xl px-4 py-3">{error}</div>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input placeholder="Drive Name (e.g. Campus Hiring 2025)" required className={inputCls} style={inputStyle} {...f("drive_name")} />
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs mb-1.5" style={{ color: "var(--text-muted)" }}>Start Date</label>
                      <input type="date" required className={inputCls} style={inputStyle} {...f("start_date")} />
                    </div>
                    <div>
                      <label className="block text-xs mb-1.5" style={{ color: "var(--text-muted)" }}>End Date</label>
                      <input type="date" required className={inputCls} style={inputStyle} {...f("end_date")} />
                    </div>
                  </div>
                  <input placeholder="Venue (optional)" className={inputCls} style={inputStyle} {...f("venue")} />

                  {/* Rounds */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-xs font-medium uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
                        Interview Rounds
                      </label>
                      <button type="button" onClick={addRound}
                        className="text-xs flex items-center gap-1 text-indigo-400 hover:text-indigo-300 transition-colors">
                        <Plus size={12} /> Add Round
                      </button>
                    </div>
                    <div className="space-y-2">
                      {rounds.map((r, i) => (
                        <div key={i} className="flex gap-2 items-center">
                          <span className="text-xs w-5 flex-shrink-0 text-center" style={{ color: "var(--text-subtle)" }}>{i + 1}</span>
                          <select value={r.round_type} onChange={(e) => updateRound(i, "round_type", e.target.value)}
                            className="flex-1 glass rounded-xl px-3 py-2 text-sm border"
                            style={inputStyle}>
                            {ROUND_TYPES.map((t) => (
                              <option key={t} value={t} style={{ background: "var(--bg-secondary)" }}>{t}</option>
                            ))}
                          </select>
                          <input placeholder="Platform" value={r.platform}
                            onChange={(e) => updateRound(i, "platform", e.target.value)}
                            className="w-28 glass rounded-xl px-3 py-2 text-sm border" style={inputStyle} />
                          <input type="datetime-local" value={r.scheduled_at}
                            onChange={(e) => updateRound(i, "scheduled_at", e.target.value)}
                            className="flex-1 glass rounded-xl px-3 py-2 text-sm border" style={inputStyle} />
                          {rounds.length > 1 && (
                            <button type="button" onClick={() => removeRound(i)}
                              className="text-rose-400 hover:text-rose-300 transition-colors"><X size={14} /></button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <motion.button type="submit" disabled={submitting} whileTap={{ scale: 0.97 }}
                    className="w-full text-white font-medium py-3 rounded-xl disabled:opacity-50"
                    style={{ background: "#6366f1" }}>
                    {submitting ? "Creating…" : "Create Drive"}
                  </motion.button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Drive list */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="glass rounded-2xl h-28 animate-pulse" />)}
          </div>
        ) : drives.length === 0 ? (
          <div className="text-center py-24" style={{ color: "var(--text-muted)" }}>
            <BookOpen size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-syne text-xl">No drives yet</p>
            <p className="text-sm mt-2">Create your first recruitment drive above</p>
          </div>
        ) : (
          <div className="space-y-4">
            {drives.map((d, i) => (
              <motion.div
                key={d.drive_id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}
                className="glass rounded-2xl p-5 border flex items-center gap-5"
                style={{ borderColor: "var(--glass-border)" }}
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                     style={{ background: "var(--bg-secondary)" }}>
                  <Calendar size={20} className="text-indigo-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-syne font-bold" style={{ color: "var(--text-primary)" }}>{d.drive_name}</h3>
                  <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                    {d.start_date} → {d.end_date} · {d.job_count || 0} jobs
                    {d.venue && ` · ${d.venue}`}
                  </p>
                </div>
                <span className={`text-xs font-medium px-3 py-1.5 rounded-xl border capitalize ${statusColor[d.status] || ""}`}>
                  {d.status}
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
