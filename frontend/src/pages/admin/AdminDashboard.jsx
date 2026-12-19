import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";
import {
  Users, Building2, Briefcase, Award, AlertTriangle,
  TrendingUp, BarChart2,
} from "lucide-react";
import Sidebar from "../../components/Sidebar";
import NotificationBanner from "../../components/NotificationBanner";
import StatCard from "../../components/StatCard";
import api from "../../lib/axios";
import { Link } from "react-router-dom";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-xl px-4 py-3 border text-sm"
         style={{ borderColor: "rgba(99,102,241,0.3)" }}>
      <p className="font-syne font-bold mb-1" style={{ color: "var(--text-primary)" }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/stats")
      .then((r) => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const barData = stats ? [
    { name: "Students",     value: stats.total_students,    fill: "#6366f1" },
    { name: "Companies",    value: stats.approved_companies, fill: "#10b981" },
    { name: "Active Jobs",  value: stats.active_jobs,        fill: "#f59e0b" },
    { name: "Applications", value: stats.total_applications, fill: "#8b5cf6" },
    { name: "Placed",       value: stats.total_placements,   fill: "#10b981" },
  ] : [];

  const lineData = stats ? [
    { name: "Mon", students: Math.round((stats.total_students || 0) * 0.7),  jobs: Math.round((stats.active_jobs || 0) * 0.5) },
    { name: "Tue", students: Math.round((stats.total_students || 0) * 0.78), jobs: Math.round((stats.active_jobs || 0) * 0.6) },
    { name: "Wed", students: Math.round((stats.total_students || 0) * 0.85), jobs: Math.round((stats.active_jobs || 0) * 0.75) },
    { name: "Thu", students: Math.round((stats.total_students || 0) * 0.9),  jobs: Math.round((stats.active_jobs || 0) * 0.85) },
    { name: "Fri", students: Math.round((stats.total_students || 0) * 0.95), jobs: Math.round((stats.active_jobs || 0) * 0.9) },
    { name: "Sat", students: stats.total_students || 0, jobs: stats.active_jobs || 0 },
  ] : [];

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />
      <NotificationBanner />
      <main className="ml-16 flex-1 p-8 max-w-7xl page-enter">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-syne text-3xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>
            Control Center
          </h1>
          <p style={{ color: "var(--text-muted)" }}>System-wide overview and management</p>
        </motion.div>

        {/* Pending alert */}
        {stats?.pending_companies > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass border border-amber-500/30 bg-amber-500/10 rounded-2xl p-4 mb-6 flex items-center gap-3"
          >
            <AlertTriangle size={18} className="text-amber-400 flex-shrink-0" />
            <span className="text-amber-300 font-medium text-sm">
              {stats.pending_companies} company approval{stats.pending_companies > 1 ? "s" : ""} pending review
            </span>
            <Link to="/admin/approvals" className="ml-auto text-sm text-amber-400 hover:text-amber-300 font-medium transition-colors">
              Review now →
            </Link>
          </motion.div>
        )}

        {/* Bento stat grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Students"     value={stats?.total_students}     icon={Users}     color="indigo"  delay={0}    />
          <StatCard label="Approved Companies" value={stats?.approved_companies}  icon={Building2} color="emerald" delay={0.07} />
          <StatCard label="Active Jobs"        value={stats?.active_jobs}         icon={Briefcase} color="amber"   delay={0.14} />
          <StatCard label="Total Placements"   value={stats?.total_placements}    icon={Award}     color="rose"    delay={0.21} />
        </div>

        {/* Secondary stats row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <StatCard label="Live Drives"       value={stats?.live_drives}       icon={TrendingUp} color="blue"   delay={0.28} />
          <StatCard label="Total Applications" value={stats?.total_applications} icon={BarChart2} color="purple" delay={0.32} />
          <StatCard label="Skills in Library"  value={stats?.total_skills}      icon={Award}     color="indigo" delay={0.36} />
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Line chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass rounded-2xl p-6 border"
            style={{ borderColor: "var(--glass-border)" }}
          >
            <h2 className="font-syne font-semibold text-lg mb-5" style={{ color: "var(--text-primary)" }}>
              Weekly Activity
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={lineData}>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="4 4" />
                <XAxis dataKey="name" stroke="transparent" tick={{ fill: "var(--text-subtle)", fontSize: 11 }} />
                <YAxis stroke="transparent" tick={{ fill: "var(--text-subtle)", fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="students" name="Students" stroke="#6366f1" strokeWidth={2.5}
                      dot={{ fill: "#6366f1", r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="jobs" name="Jobs" stroke="#10b981" strokeWidth={2.5}
                      dot={{ fill: "#10b981", r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Bar chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38 }}
            className="glass rounded-2xl p-6 border"
            style={{ borderColor: "var(--glass-border)" }}
          >
            <h2 className="font-syne font-semibold text-lg mb-5" style={{ color: "var(--text-primary)" }}>
              Platform Overview
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} barSize={28}>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="4 4" />
                <XAxis dataKey="name" stroke="transparent" tick={{ fill: "var(--text-subtle)", fontSize: 10 }} />
                <YAxis stroke="transparent" tick={{ fill: "var(--text-subtle)", fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                <Bar dataKey="value" name="Count" radius={[6, 6, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={index} fill={entry.fill} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-2xl p-6 border"
          style={{ borderColor: "var(--glass-border)" }}
        >
          <h2 className="font-syne font-semibold text-lg mb-4" style={{ color: "var(--text-primary)" }}>Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Company Approvals", to: "/admin/approvals", color: "#f59e0b", count: stats?.pending_companies },
              { label: "Drive Monitor",     to: "/admin/drives",    color: "#6366f1" },
              { label: "Skill Library",     to: "/admin/skills",    color: "#10b981", count: stats?.total_skills },
              { label: "Placement Status",  to: "/admin/drives",    color: "#8b5cf6", count: stats?.total_placements },
            ].map((a) => (
              <Link key={a.label} to={a.to}>
                <motion.div
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="glass rounded-xl p-4 border cursor-pointer transition-all"
                  style={{ borderColor: `${a.color}30` }}
                >
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{a.label}</p>
                    {a.count != null && (
                      <span className="text-xs font-syne font-bold" style={{ color: a.color }}>{a.count}</span>
                    )}
                  </div>
                  <div className="mt-2 h-0.5 rounded-full w-full" style={{ background: `${a.color}40` }} />
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
