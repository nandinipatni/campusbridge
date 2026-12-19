import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Building2, Calendar, MapPin, Search } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import NotificationBanner from "../../components/NotificationBanner";
import api from "../../lib/axios";

const statusColor = {
  upcoming:  { text: "text-blue-400",    bg: "bg-blue-400/10",   border: "border-blue-400/20"   },
  live:      { text: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/20" },
  completed: { text: "text-slate-400",   bg: "bg-slate-400/10",  border: "border-slate-400/20"   },
  cancelled: { text: "text-rose-400",    bg: "bg-rose-400/10",   border: "border-rose-400/20"    },
};

export default function DriveMonitor() {
  const [drives, setDrives]  = useState([]);
  const [search, setSearch]  = useState("");
  const [filter, setFilter]  = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/drives/")
      .then((r) => setDrives(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = drives.filter((d) => {
    const matchSearch = d.drive_name?.toLowerCase().includes(search.toLowerCase()) ||
                        d.company_name?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || d.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />
      <NotificationBanner />
      <main className="ml-16 flex-1 p-8 max-w-5xl page-enter">

        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-syne text-3xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>Drive Monitor</h1>
          <p style={{ color: "var(--text-muted)" }}>All recruitment drives across the platform</p>
        </motion.div>

        {/* Filters */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--text-subtle)" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search drives or companies…"
              className="w-full glass rounded-xl pl-10 pr-4 py-2.5 text-sm border transition-all"
              style={{ background: "var(--glass-bg)", borderColor: "var(--glass-border)", color: "var(--text-primary)" }}
            />
          </div>
          <div className="flex gap-2">
            {["all", "upcoming", "live", "completed", "cancelled"].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`text-xs font-medium px-3 py-2 rounded-xl border transition-all capitalize ${
                  filter === s
                    ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300"
                    : "glass border text-slate-400 hover:border-indigo-500/20"
                }`}
                style={{ borderColor: filter === s ? undefined : "var(--glass-border)" }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Summary pills */}
        <div className="flex gap-3 mb-6 flex-wrap">
          {["upcoming", "live", "completed"].map((s) => {
            const count = drives.filter((d) => d.status === s).length;
            const sc = statusColor[s];
            return (
              <div key={s} className={`glass rounded-xl px-4 py-2 border text-sm flex items-center gap-2 ${sc.border}`}>
                <span className={`w-2 h-2 rounded-full ${sc.bg.replace("/10", "")} ${s === "live" ? "animate-pulse" : ""}`}
                      style={{ background: s === "live" ? "#10b981" : s === "upcoming" ? "#3b82f6" : "#64748b" }} />
                <span className={sc.text + " font-medium capitalize"}>{s}</span>
                <span className="font-syne font-bold" style={{ color: "var(--text-primary)" }}>{count}</span>
              </div>
            );
          })}
        </div>

        {/* Drive list */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="glass rounded-2xl h-24 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24" style={{ color: "var(--text-muted)" }}>
            <Building2 size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-syne text-xl">No drives found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((d, i) => {
              const sc = statusColor[d.status] || statusColor.upcoming;
              return (
                <motion.div
                  key={d.drive_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="glass rounded-2xl p-5 border flex items-center gap-4"
                  style={{ borderColor: "var(--glass-border)" }}
                >
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center"
                       style={{ background: "var(--bg-secondary)" }}>
                    <Building2 size={20} className="text-indigo-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-syne font-bold truncate" style={{ color: "var(--text-primary)" }}>
                      {d.drive_name}
                    </h3>
                    <div className="flex items-center gap-3 mt-1 text-xs flex-wrap" style={{ color: "var(--text-muted)" }}>
                      <span className="flex items-center gap-1"><Building2 size={11} />{d.company_name}</span>
                      <span className="flex items-center gap-1">
                        <Calendar size={11} />{d.start_date} → {d.end_date}
                      </span>
                      {d.venue && (
                        <span className="flex items-center gap-1"><MapPin size={11} />{d.venue}</span>
                      )}
                    </div>
                  </div>
                  <span className={`flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-xl border capitalize ${sc.text} ${sc.bg} ${sc.border}`}>
                    {d.status}
                    {d.status === "live" && <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                  </span>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
