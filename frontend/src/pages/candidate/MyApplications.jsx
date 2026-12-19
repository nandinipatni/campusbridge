import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, Calendar, Building2 } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import NotificationBanner from "../../components/NotificationBanner";
import api from "../../lib/axios";
import { getStatusColor } from "../../lib/utils";

export default function MyApplications() {
  const [apps, setApps]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/applications/my")
      .then((r) => setApps(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />
      <NotificationBanner />
      <main className="ml-16 flex-1 p-8 max-w-5xl page-enter">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-syne text-3xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>
            My Applications
          </h1>
          <p style={{ color: "var(--text-muted)" }}>{apps.length} total applications</p>
        </motion.div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="glass rounded-2xl h-24 animate-pulse" />
            ))}
          </div>
        ) : apps.length === 0 ? (
          <div className="text-center py-24" style={{ color: "var(--text-muted)" }}>
            <Briefcase size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-syne text-xl">No applications yet</p>
            <p className="text-sm mt-2">Head to the Discover tab and apply to jobs!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {apps.map((app, i) => (
              <motion.div
                key={app.application_id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="glass rounded-2xl p-5 border flex items-center gap-5"
                style={{ borderColor: "var(--glass-border)" }}
              >
                {/* Match score circle */}
                <div className="flex-shrink-0 w-14 h-14 rounded-2xl flex flex-col items-center justify-center"
                     style={{ background: "var(--bg-secondary)" }}>
                  <span className="font-syne font-black text-base text-indigo-400">
                    {app.match_score ?? "—"}
                  </span>
                  <span className="text-[9px] uppercase tracking-wide" style={{ color: "var(--text-subtle)" }}>match</span>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-syne font-bold text-base truncate" style={{ color: "var(--text-primary)" }}>
                    {app.job_title}
                  </h3>
                  <div className="flex items-center gap-3 mt-1 text-xs flex-wrap" style={{ color: "var(--text-muted)" }}>
                    <span className="flex items-center gap-1"><Building2 size={11} />{app.company_name}</span>
                    <span className="flex items-center gap-1">
                      <Calendar size={11} />
                      {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : "—"}
                    </span>
                    {app.drive_name && <span className="opacity-70">{app.drive_name}</span>}
                  </div>
                </div>

                <div className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-xl border capitalize ${getStatusColor(app.status)}`}>
                  {app.status}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
