import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, Users, TrendingUp, Plus, Building2 } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import NotificationBanner from "../../components/NotificationBanner";
import StatCard from "../../components/StatCard";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { Link } from "react-router-dom";

export default function CompanyDashboard() {
  const { user } = useAuthStore();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs]       = useState([]);
  const [drives, setDrives]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/companies/me").catch(() => ({ data: null })),
      api.get("/jobs/company/mine").catch(() => ({ data: [] })),
      api.get("/drives/company/mine").catch(() => ({ data: [] })),
    ]).then(([cRes, jRes, dRes]) => {
      setCompany(cRes.data);
      setJobs(jRes.data || []);
      setDrives(dRes.data || []);
      setLoading(false);
    });
  }, []);

  const totalApplicants = jobs.reduce((s, j) => s + (j.application_count || 0), 0);
  const activeJobs = jobs.filter((j) => j.is_active).length;

  const statusColor = {
    upcoming:  "text-blue-400 bg-blue-400/10",
    live:      "text-emerald-400 bg-emerald-400/10",
    completed: "text-slate-400 bg-slate-400/10",
    cancelled: "text-rose-400 bg-rose-400/10",
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />
      <NotificationBanner />
      <main className="ml-16 flex-1 p-8 max-w-6xl page-enter">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-syne text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
                {company ? company.company_name : "Company Dashboard"}
              </h1>
              <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
                {company
                  ? company.approval_status === "approved"
                    ? "✓ Approved — you can post drives and jobs"
                    : company.approval_status === "pending"
                    ? "⏳ Approval pending — please wait for admin review"
                    : "✗ Application rejected"
                  : "Register your company to get started"}
              </p>
            </div>
            <div className="flex gap-3">
              <Link to="/company/drives">
                <motion.button whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 text-sm font-medium px-4 py-2.5 rounded-xl glass border transition-all hover:border-indigo-500/40"
                  style={{ color: "var(--text-primary)", borderColor: "var(--glass-border)" }}>
                  <Building2 size={15} /> Manage Drives
                </motion.button>
              </Link>
              <Link to="/company/post-job">
                <motion.button whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 text-sm font-medium px-4 py-2.5 rounded-xl text-white"
                  style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
                  <Plus size={15} /> Post Job
                </motion.button>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Pending approval banner */}
        {company && company.approval_status === "pending" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass border border-amber-500/30 bg-amber-500/10 rounded-2xl p-4 mb-6 flex items-center gap-3"
          >
            <span className="text-amber-400 font-medium text-sm">
              ⏳ Your company is awaiting admin approval before you can create drives or post jobs.
            </span>
          </motion.div>
        )}

        {/* No company registered */}
        {!company && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass rounded-2xl p-10 border text-center mb-8"
            style={{ borderColor: "var(--glass-border)" }}
          >
            <Building2 size={40} className="mx-auto mb-4 text-indigo-400" />
            <h2 className="font-syne font-bold text-xl mb-2" style={{ color: "var(--text-primary)" }}>Register Your Company</h2>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
              Complete your company profile to start posting drives and hiring candidates.
            </p>
            <CompanyRegisterInline onSuccess={setCompany} />
          </motion.div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Drives"    value={drives.length}    icon={Building2}  color="indigo"  delay={0}    />
          <StatCard label="Active Jobs"     value={activeJobs}       icon={Briefcase}  color="emerald" delay={0.07} />
          <StatCard label="Total Applicants" value={totalApplicants} icon={Users}      color="amber"   delay={0.14} />
          <StatCard label="Jobs Posted"     value={jobs.length}      icon={TrendingUp} color="purple"  delay={0.21} />
        </div>

        {/* Recent drives */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="glass rounded-2xl p-6 border"
            style={{ borderColor: "var(--glass-border)" }}
          >
            <h2 className="font-syne font-bold text-lg mb-4" style={{ color: "var(--text-primary)" }}>Recent Drives</h2>
            {drives.length === 0 ? (
              <p className="text-sm py-4 text-center" style={{ color: "var(--text-muted)" }}>No drives yet</p>
            ) : (
              <div className="space-y-3">
                {drives.slice(0, 5).map((d) => (
                  <div key={d.drive_id}
                       className="flex items-center justify-between p-3 rounded-xl"
                       style={{ background: "var(--bg-secondary)" }}>
                    <div>
                      <p className="font-medium text-sm" style={{ color: "var(--text-primary)" }}>{d.drive_name}</p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                        {d.job_count || 0} jobs · {d.start_date}
                      </p>
                    </div>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-lg capitalize ${statusColor[d.status] || "text-slate-400"}`}>
                      {d.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Recent jobs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass rounded-2xl p-6 border"
            style={{ borderColor: "var(--glass-border)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-syne font-bold text-lg" style={{ color: "var(--text-primary)" }}>Posted Jobs</h2>
              <Link to="/company/pipeline" className="text-xs text-indigo-400 hover:underline">View Pipeline →</Link>
            </div>
            {jobs.length === 0 ? (
              <p className="text-sm py-4 text-center" style={{ color: "var(--text-muted)" }}>No jobs posted yet</p>
            ) : (
              <div className="space-y-3">
                {jobs.slice(0, 5).map((j) => (
                  <div key={j.job_id}
                       className="flex items-center justify-between p-3 rounded-xl"
                       style={{ background: "var(--bg-secondary)" }}>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate" style={{ color: "var(--text-primary)" }}>{j.title}</p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                        {j.application_count || 0} applicants
                      </p>
                    </div>
                    <span className={`flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-lg ml-2 ${j.is_active ? "text-emerald-400 bg-emerald-400/10" : "text-slate-400 bg-slate-400/10"}`}>
                      {j.is_active ? "Active" : "Closed"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
}

/* Inline company registration form */
function CompanyRegisterInline({ onSuccess }) {
  const [form, setForm] = useState({ company_name: "", city: "", state: "", pincode: "", website: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/companies/register", form);
      const cRes = await api.get("/companies/me");
      onSuccess(cRes.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed");
    } finally { setLoading(false); }
  };

  const inputCls = "w-full glass rounded-xl px-4 py-3 text-sm border transition-all";
  const inputStyle = { background: "var(--glass-bg)", borderColor: "var(--glass-border)", color: "var(--text-primary)" };
  const f = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  return (
    <form onSubmit={submit} className="max-w-md mx-auto text-left space-y-3">
      {error && <p className="text-rose-400 text-sm">{error}</p>}
      <input placeholder="Company Name" required className={inputCls} style={inputStyle} {...f("company_name")} />
      <input placeholder="Website (optional)" className={inputCls} style={inputStyle} {...f("website")} />
      <div className="grid grid-cols-3 gap-2">
        <input placeholder="City" required className={inputCls} style={inputStyle} {...f("city")} />
        <input placeholder="State" required className={inputCls} style={inputStyle} {...f("state")} />
        <input placeholder="Pincode" required className={inputCls} style={inputStyle} {...f("pincode")} />
      </div>
      <motion.button whileTap={{ scale: 0.97 }} type="submit" disabled={loading}
        className="w-full text-white font-medium py-3 rounded-xl disabled:opacity-50"
        style={{ background: "#6366f1" }}>
        {loading ? "Submitting…" : "Register Company"}
      </motion.button>
    </form>
  );
}
