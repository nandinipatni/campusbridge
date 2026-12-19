import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, ChevronDown } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import NotificationBanner from "../../components/NotificationBanner";
import KanbanBoard from "../../components/KanbanBoard";
import api from "../../lib/axios";

export default function Pipeline() {
  const [jobs, setJobs]         = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    api.get("/jobs/company/mine")
      .then((r) => {
        const list = r.data || [];
        setJobs(list);
        if (list.length > 0) setSelectedJob(list[0]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />
      <NotificationBanner />
      <main className="ml-16 flex-1 p-8 page-enter">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-syne text-3xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>
            Talent Pipeline
          </h1>
          <p style={{ color: "var(--text-muted)" }}>Move candidates through your hiring stages</p>
        </motion.div>

        {/* Job selector */}
        {!loading && jobs.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6 flex items-center gap-3 flex-wrap"
          >
            <span className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>Viewing pipeline for:</span>
            <div className="relative">
              <select
                value={selectedJob?.job_id || ""}
                onChange={(e) => {
                  const j = jobs.find((j) => j.job_id === Number(e.target.value));
                  setSelectedJob(j || null);
                }}
                className="glass rounded-xl pl-4 pr-10 py-2.5 text-sm border appearance-none cursor-pointer"
                style={{
                  background: "var(--glass-bg)",
                  borderColor: "var(--glass-border)",
                  color: "var(--text-primary)",
                  minWidth: 240,
                }}
              >
                {jobs.map((j) => (
                  <option key={j.job_id} value={j.job_id}
                          style={{ background: "var(--bg-secondary)" }}>
                    {j.title} ({j.application_count || 0} applicants)
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                           style={{ color: "var(--text-subtle)" }} />
            </div>
          </motion.div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64" style={{ color: "var(--text-muted)" }}>
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-24" style={{ color: "var(--text-muted)" }}>
            <Users size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-syne text-xl">No jobs posted yet</p>
            <p className="text-sm mt-2">Post a job to start managing your talent pipeline</p>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
            {selectedJob && (
              <div className="mb-4">
                <h2 className="font-syne font-bold text-xl" style={{ color: "var(--text-primary)" }}>
                  {selectedJob.title}
                </h2>
                <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
                  {selectedJob.drive_name}
                </p>
              </div>
            )}
            <KanbanBoard jobId={selectedJob?.job_id} />
          </motion.div>
        )}
      </main>
    </div>
  );
}
