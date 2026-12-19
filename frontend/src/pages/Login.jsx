import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Mail, Lock, Eye, EyeOff, ArrowRight, Sun, Moon } from "lucide-react";
import api from "../lib/axios";
import { useAuthStore } from "../store/authStore";

const DEMO_USERS = [
  { role: "Officer",  color: "text-amber-400",  email: "admin@skillsync.com", password: "admin123" },
  { role: "Company",  color: "text-emerald-400", email: "hr@google.com",       password: "company123" },
  { role: "Student",  color: "text-blue-400",    email: "arjun@student.edu",   password: "student123" },
];

export default function Login() {
  const [form, setForm]       = useState({ email: "", password: "" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);
  const { setAuth, darkMode, toggleDarkMode } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/auth/login", form);
      const { access_token, user_id, role_type, username } = res.data;
      localStorage.setItem("skillsync_token", access_token);
      setAuth({ user_id, role_type, username }, access_token);
      const map = { student: "/candidate", company: "/company", officer: "/admin" };
      navigate(map[role_type] || "/");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(Array.isArray(detail) ? detail.map((d) => d.msg).join(", ") : detail || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, password) => setForm({ email, password });

  const inputCls = "w-full glass rounded-xl border transition-all text-sm";
  const inputStyle = { background: "var(--glass-bg)", borderColor: "var(--glass-border)", color: "var(--text-primary)" };

  return (
    <div className="min-h-screen flex hero-gradient" style={{ background: "var(--bg-primary)" }}>

      {/* ── Left branding panel ─────────────────────────────── */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden">
        <div className="absolute top-1/3 -left-20 w-96 h-96 rounded-full blur-3xl pointer-events-none"
             style={{ background: "rgba(99,102,241,0.15)" }} />
        <div className="absolute bottom-1/4 right-0 w-64 h-64 rounded-full blur-3xl pointer-events-none"
             style={{ background: "rgba(16,185,129,0.1)" }} />

        <div className="flex items-center gap-2.5 relative z-10">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center glow-indigo"
               style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
            <Zap size={18} className="text-white" />
          </div>
          <span className="font-syne font-black text-xl" style={{ color: "var(--text-primary)" }}>
            Skill<span className="text-indigo-400">Sync</span>
          </span>
        </div>

        <div className="relative z-10">
          <motion.h1
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="font-syne font-black text-5xl leading-tight mb-6"
            style={{ color: "var(--text-primary)" }}
          >
            Your next <br />
            <span className="gradient-text">opportunity</span><br />
            awaits.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
            className="text-lg leading-relaxed max-w-sm"
            style={{ color: "var(--text-muted)" }}
          >
            SQL-powered skill matching connects you to jobs built for your profile.
          </motion.p>
          <div className="flex gap-3 mt-10">
            {[{ label: "Students", value: "7" }, { label: "Companies", value: "3" }, { label: "Live Jobs", value: "4" }].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="glass rounded-xl px-4 py-3 border flex-1 text-center"
                style={{ borderColor: "var(--glass-border)" }}
              >
                <p className="font-syne font-black text-xl text-indigo-400">{s.value}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <p className="text-xs relative z-10" style={{ color: "var(--text-subtle)" }}>
          © 2025 CampusBridge — DBMS Mini Project
        </p>
      </div>

      {/* ── Right form panel ────────────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12 relative">
        <button
          onClick={toggleDarkMode}
          className="absolute top-6 right-6 w-9 h-9 rounded-xl flex items-center justify-center glass border transition-all"
          style={{ color: "var(--text-muted)", borderColor: "var(--glass-border)" }}
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <div className="lg:hidden flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
               style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
            <Zap size={15} className="text-white" />
          </div>
          <span className="font-syne font-black text-lg" style={{ color: "var(--text-primary)" }}>
            Skill<span className="text-indigo-400">Sync</span>
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <div className="mb-8">
            <h2 className="font-syne font-black text-3xl mb-2" style={{ color: "var(--text-primary)" }}>
              Welcome back
            </h2>
            <p style={{ color: "var(--text-muted)" }}>Sign in to your Skill-Sync account</p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="mb-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm rounded-xl px-4 py-3"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="relative">
              <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "var(--text-subtle)" }} />
              <input
                type="email" placeholder="Email address" required
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={`${inputCls} pl-11 pr-4 py-3.5`} style={inputStyle}
              />
            </div>

            <div className="relative">
              <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "var(--text-subtle)" }} />
              <input
                type={showPw ? "text" : "password"} placeholder="Password" required
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                className={`${inputCls} pl-11 pr-12 py-3.5`} style={inputStyle}
              />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                style={{ color: "var(--text-subtle)" }}>
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            <motion.button
              type="submit" disabled={loading} whileTap={{ scale: 0.97 }}
              className="flex items-center justify-center gap-2 text-white font-semibold py-3.5 rounded-xl mt-2 disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", boxShadow: loading ? "none" : "0 0 20px rgba(99,102,241,0.4)" }}
            >
              {loading
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><span>Sign In</span><ArrowRight size={16} /></>
              }
            </motion.button>
          </form>

          {/* Demo credentials — click to auto-fill */}
          <div className="mt-6 glass rounded-xl p-4 border" style={{ borderColor: "var(--glass-border)" }}>
            <p className="text-xs font-semibold mb-3" style={{ color: "var(--text-muted)" }}>
              🎓 Demo — click any row to auto-fill
            </p>
            <div className="space-y-2">
              {DEMO_USERS.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  onClick={() => fillDemo(d.email, d.password)}
                  className="w-full text-left text-xs px-3 py-2 rounded-lg transition-all hover:bg-white/5 flex items-center justify-between group"
                >
                  <span className={`font-semibold ${d.color}`}>{d.role}</span>
                  <span style={{ color: "var(--text-subtle)" }}>{d.email}</span>
                  <span className="opacity-0 group-hover:opacity-100 text-indigo-400 transition-opacity text-[10px]">↑ fill</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-sm mt-6" style={{ color: "var(--text-muted)" }}>
            New to Skill-Sync?{" "}
            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
              Create account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
