import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, User, Mail, Lock, ArrowRight, Eye, EyeOff, CheckCircle } from "lucide-react";
import api from "../lib/axios";

const ROLES = [
  { value: "student",  label: "Student",           desc: "Looking for placement",  color: "#6366f1" },
  { value: "company",  label: "Company / HR",       desc: "Hiring candidates",      color: "#10b981" },
];

export default function Register() {
  const [form, setForm] = useState({
    username: "", email: "", password: "", first_name: "", last_name: "", role_type: "student",
  });
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/auth/register", form);
      setSuccess(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        // Pydantic validation errors come as an array
        setError(detail.map((d) => d.msg || d.message || JSON.stringify(d)).join(", "));
      } else {
        setError(detail || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const f = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  const inputCls = "w-full glass rounded-xl px-4 py-3 text-sm border transition-all";
  const inputStyle = { background: "var(--glass-bg)", borderColor: "var(--glass-border)", color: "var(--text-primary)" };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 hero-gradient" style={{ background: "var(--bg-primary)" }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                 style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
              <Zap size={18} className="text-white" />
            </div>
            <span className="font-syne font-black text-xl" style={{ color: "var(--text-primary)" }}>
              Skill<span className="text-indigo-400">Sync</span>
            </span>
          </Link>
          <h1 className="font-syne font-black text-3xl mb-2" style={{ color: "var(--text-primary)" }}>
            Create account
          </h1>
          <p style={{ color: "var(--text-muted)" }}>Join the placement platform</p>
        </div>

        <div className="glass rounded-3xl p-8 border" style={{ borderColor: "var(--glass-border)" }}>
          {/* Success */}
          <AnimatePresence>
            {success && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl px-4 py-3 flex items-center gap-2"
              >
                <CheckCircle size={16} /> Account created! Redirecting to login...
              </motion.div>
            )}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-6 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm rounded-xl px-4 py-3"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Role selector */}
          <div className="mb-6">
            <p className="text-xs font-medium uppercase tracking-wide mb-3" style={{ color: "var(--text-muted)" }}>I am a...</p>
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setForm({ ...form, role_type: r.value })}
                  className={`glass rounded-xl p-3 border text-left transition-all ${
                    form.role_type === r.value ? "border-indigo-500/50" : ""
                  }`}
                  style={{
                    borderColor: form.role_type === r.value ? r.color + "80" : "var(--glass-border)",
                    background: form.role_type === r.value ? r.color + "15" : "var(--glass-bg)",
                  }}
                >
                  <p className="font-syne font-bold text-sm" style={{ color: form.role_type === r.value ? r.color : "var(--text-primary)" }}>
                    {r.label}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{r.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--text-subtle)" }} />
                <input placeholder="First name" className={`${inputCls} pl-10`} style={inputStyle} required {...f("first_name")} />
              </div>
              <input placeholder="Last name" className={inputCls} style={inputStyle} required {...f("last_name")} />
            </div>

            <div className="relative">
              <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--text-subtle)" }} />
              <input placeholder="Username" className={`${inputCls} pl-10`} style={inputStyle} required {...f("username")} />
            </div>

            <div className="relative">
              <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--text-subtle)" }} />
              <input type="email" placeholder="Email address" className={`${inputCls} pl-10`} style={inputStyle} required {...f("email")} />
            </div>

            <div className="relative">
              <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--text-subtle)" }} />
              <input
                type={showPw ? "text" : "password"}
                placeholder="Password"
                className={`${inputCls} pl-10 pr-10`}
                style={inputStyle}
                required
                {...f("password")}
              />
              <button type="button" onClick={() => setShowPw(!showPw)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--text-subtle)" }}>
                {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>

            <motion.button
              type="submit"
              disabled={loading || success}
              whileTap={{ scale: 0.97 }}
              className="flex items-center justify-center gap-2 text-white font-semibold py-3.5 rounded-xl mt-2 disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                       boxShadow: "0 0 20px rgba(99,102,241,0.3)" }}
            >
              {loading
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <> Create Account <ArrowRight size={16} /> </>
              }
            </motion.button>
          </form>

          <p className="text-center text-sm mt-5" style={{ color: "var(--text-muted)" }}>
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-400 font-medium hover:text-indigo-300 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
