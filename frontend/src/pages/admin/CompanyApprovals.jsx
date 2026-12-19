import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, Building2, Globe, MapPin, Mail } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import NotificationBanner from "../../components/NotificationBanner";
import api from "../../lib/axios";

export default function CompanyApprovals() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing]   = useState({}); // { company_id: "approving" | "rejecting" }

  useEffect(() => {
    api.get("/admin/companies/pending")
      .then((r) => setPending(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const decide = async (companyId, decision) => {
    setActing((p) => ({ ...p, [companyId]: decision }));
    try {
      await api.post(`/admin/companies/${companyId}/approve?decision=${decision}`);
      setPending((p) => p.filter((c) => c.company_id !== companyId));
    } catch (err) {
      alert(err.response?.data?.detail || "Action failed");
    } finally {
      setActing((p) => { const n = { ...p }; delete n[companyId]; return n; });
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />
      <NotificationBanner />
      <main className="ml-16 flex-1 p-8 max-w-4xl page-enter">

        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-syne text-3xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>
            Company Approvals
          </h1>
          <p style={{ color: "var(--text-muted)" }}>
            {pending.length} pending {pending.length === 1 ? "request" : "requests"}
          </p>
        </motion.div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="glass rounded-2xl h-36 animate-pulse" />
            ))}
          </div>
        ) : pending.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
            style={{ color: "var(--text-muted)" }}
          >
            <CheckCircle size={52} className="mx-auto mb-4 text-emerald-400 opacity-60" />
            <p className="font-syne text-xl mb-2">All caught up!</p>
            <p className="text-sm">No pending company approvals</p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {pending.map((c, i) => (
                <motion.div
                  key={c.company_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 60, transition: { duration: 0.25 } }}
                  transition={{ delay: i * 0.06 }}
                  className="glass rounded-2xl p-6 border"
                  style={{ borderColor: "var(--glass-border)" }}
                >
                  <div className="flex items-start justify-between gap-4">
                    {/* Company info */}
                    <div className="flex gap-4 flex-1 min-w-0">
                      <div className="w-14 h-14 rounded-xl flex-shrink-0 flex items-center justify-center"
                           style={{ background: "linear-gradient(135deg,rgba(99,102,241,0.2),rgba(139,92,246,0.15))",
                                    border: "1px solid rgba(99,102,241,0.25)" }}>
                        <Building2 size={22} className="text-indigo-400" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-syne font-bold text-lg" style={{ color: "var(--text-primary)" }}>
                          {c.company_name}
                        </h3>
                        <div className="flex flex-wrap gap-3 mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
                          <span className="flex items-center gap-1">
                            <Mail size={11} /> {c.email}
                          </span>
                          {c.city && (
                            <span className="flex items-center gap-1">
                              <MapPin size={11} /> {c.city}, {c.state}
                            </span>
                          )}
                          {c.website && (
                            <a href={c.website} target="_blank" rel="noreferrer"
                               className="flex items-center gap-1 text-indigo-400 hover:underline">
                              <Globe size={11} /> {c.website}
                            </a>
                          )}
                        </div>
                        <div className="mt-2 text-xs" style={{ color: "var(--text-subtle)" }}>
                          Registered by: {c.first_name} {c.last_name} ·{" "}
                          {c.created_at ? new Date(c.created_at).toLocaleDateString() : ""}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 flex-shrink-0">
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => decide(c.company_id, "approved")}
                        disabled={!!acting[c.company_id]}
                        className="flex items-center gap-1.5 text-sm font-medium px-4 py-2.5 rounded-xl transition-all disabled:opacity-50 text-white"
                        style={{ background: "#10b981", boxShadow: "0 0 15px rgba(16,185,129,0.3)" }}
                      >
                        {acting[c.company_id] === "approved"
                          ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          : <CheckCircle size={14} />}
                        Approve
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => decide(c.company_id, "rejected")}
                        disabled={!!acting[c.company_id]}
                        className="flex items-center gap-1.5 text-sm font-medium px-4 py-2.5 rounded-xl glass border transition-all disabled:opacity-50 text-rose-400"
                        style={{ borderColor: "rgba(244,63,94,0.3)" }}
                      >
                        {acting[c.company_id] === "rejected"
                          ? <div className="w-4 h-4 border-2 border-rose-400/30 border-t-rose-400 rounded-full animate-spin" />
                          : <XCircle size={14} />}
                        Reject
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
