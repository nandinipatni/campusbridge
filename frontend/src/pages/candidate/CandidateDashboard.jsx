import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Sparkles, TrendingUp, Command } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import NotificationBanner from "../../components/NotificationBanner";
import JobCard from "../../components/JobCard";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";

export default function CandidateDashboard() {
  const { user } = useAuthStore();
  const [jobs, setJobs]       = useState([]);
  const [profile, setProfile] = useState(null);
  const [search, setSearch]   = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/jobs/listings").catch(() => ({ data: [] })),
      api.get("/students/profile/me").catch(() => ({ data: null })),
    ]).then(([jRes, pRes]) => {
      setJobs(jRes.data || []);
      setProfile(pRes.data);
      setLoading(false);
    });
  }, []);

  const filtered = jobs.filter(
    (j) =>
      j.title?.toLowerCase().includes(search.toLowerCase()) ||
      j.company_name?.toLowerCase().includes(search.toLowerCase())
  );

  const topMatches = filtered.filter((j) => (j.match_score ?? 0) >= 70);
  const allJobs    = filtered;

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />
      <NotificationBanner />

      <main className="ml-16 flex-1 p-8 max-w-7xl page-enter">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between mb-1">
            <h1 className="font-syne text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
              {profile
                ? <>Good to see you, <span className="gradient-text">{profile.first_name}</span> 👋</>
                : "Discover Jobs"}
            </h1>
            {profile && (
              <div className="glass rounded-xl px-4 py-2 border text-sm flex items-center gap-2" style={{ borderColor: "var(--glass-border)" }}>
                <TrendingUp size={14} className="text-emerald-400" />
                <span style={{ color: "var(--text-muted)" }}>CGPA</span>
                <span className="font-syne font-bold text-emerald-400">{profile.current_cgpa}</span>
              </div>
            )}
          </div>
          <p style={{ color: "var(--text-muted)" }}>
            {loading ? "Loading opportunities..." : `${filtered.length} opportunities match your profile`}
          </p>
        </motion.div>

        {/* Command-K search */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative max-w-2xl mb-10"
        >
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "var(--text-subtle)" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs, companies, roles…"
            className="w-full glass rounded-2xl pl-12 pr-16 py-4 text-sm border transition-all"
            style={{
              background: "var(--glass-bg)",
              borderColor: "var(--glass-border)",
              color: "var(--text-primary)",
            }}
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <Command size={12} style={{ color: "var(--text-subtle)" }} />
            <span className="text-xs" style={{ color: "var(--text-subtle)" }}>K</span>
          </div>
        </motion.div>

        {/* Netflix row — Top matches */}
        {topMatches.length > 0 && (
          <section className="mb-12">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-2 mb-5"
            >
              <Sparkles size={18} className="text-indigo-400" />
              <h2 className="font-syne text-xl font-bold" style={{ color: "var(--text-primary)" }}>
                Top Matches for You
              </h2>
              <span className="glass text-xs px-2 py-0.5 rounded-full border ml-1"
                    style={{ color: "var(--text-muted)", borderColor: "var(--glass-border)" }}>
                {topMatches.length}
              </span>
            </motion.div>

            <div className="flex gap-4 overflow-x-auto pb-3 -mx-1 px-1">
              {topMatches.map((job, i) => (
                <div key={job.job_id} className="flex-shrink-0 w-72">
                  <JobCard job={job} index={i} studentCgpa={profile?.current_cgpa ?? 0} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* All jobs grid */}
        <section>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-2 mb-5"
          >
            <h2 className="font-syne text-xl font-bold" style={{ color: "var(--text-primary)" }}>
              All Open Positions
            </h2>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="glass rounded-2xl p-5 h-52 animate-pulse" style={{ borderColor: "var(--glass-border)" }} />
              ))}
            </div>
          ) : allJobs.length === 0 ? (
            <div className="text-center py-24" style={{ color: "var(--text-muted)" }}>
              <Search size={40} className="mx-auto mb-4 opacity-30" />
              <p className="text-lg font-syne">No jobs found</p>
              <p className="text-sm mt-1">Try a different search term</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {allJobs.map((job, i) => (
                <JobCard key={job.job_id} job={job} index={i} studentCgpa={profile?.current_cgpa ?? 0} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
