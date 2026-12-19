import { motion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { useRef } from "react";
import {
  Zap, ArrowRight, Users, Building2, BarChart2,
  CheckCircle, Star, Sparkles, Code2, Database, Brain,
  Sun, Moon,
} from "lucide-react";
import { useAuthStore } from "../store/authStore";

const FEATURES = [
  {
    icon: Brain,
    title: "AI Skill Matching",
    desc: "SQL-computed skill intersection scores rank you against every job — no guessing, just data.",
    color: "#6366f1",
  },
  {
    icon: BarChart2,
    title: "Kanban Pipeline",
    desc: "Company HRs drag candidates from Applied → Interviewing → Hired in a visual board.",
    color: "#10b981",
  },
  {
    icon: Code2,
    title: "Resume Parsing",
    desc: "Upload a PDF and let the system extract your skills automatically using NLP matching.",
    color: "#f59e0b",
  },
  {
    icon: Database,
    title: "Full DBMS Showcase",
    desc: "Triggers, stored procedures, cursors, transactions — all live in production MySQL.",
    color: "#8b5cf6",
  },
];

const STATS = [
  { label: "Students Placed", value: "2,400+", color: "#6366f1" },
  { label: "Companies Onboarded", value: "180+",  color: "#10b981" },
  { label: "Active Job Drives", value: "60+",    color: "#f59e0b" },
  { label: "Skill Match Accuracy", value: "94%", color: "#f43f5e" },
];

const ROLES = [
  {
    icon: Users,
    title: "For Students",
    desc: "Discover jobs matching your skills, track every application, and get placed faster.",
    bg: "from-indigo-500/20 to-purple-500/10",
    border: "border-indigo-500/30",
    link: "/register",
    cta: "Join as Student",
    color: "#6366f1",
  },
  {
    icon: Building2,
    title: "For Companies",
    desc: "Post drives, review matched candidates in a visual pipeline, and hire the best fit.",
    bg: "from-emerald-500/20 to-teal-500/10",
    border: "border-emerald-500/30",
    link: "/register",
    cta: "Register Company",
    color: "#10b981",
  },
  {
    icon: BarChart2,
    title: "For Officers",
    desc: "Monitor all placement activity, approve companies, manage the skill library.",
    bg: "from-amber-500/20 to-orange-500/10",
    border: "border-amber-500/30",
    link: "/login",
    cta: "Officer Login",
    color: "#f59e0b",
  },
];

function FloatingOrb({ x, y, size, color, delay }) {
  return (
    <motion.div
      className="absolute rounded-full blur-3xl pointer-events-none"
      style={{ left: x, top: y, width: size, height: size, background: color }}
      animate={{ y: [0, -30, 0], opacity: [0.15, 0.3, 0.15] }}
      transition={{ duration: 6 + delay, repeat: Infinity, ease: "easeInOut", delay }}
    />
  );
}

export default function Landing() {
  const { darkMode, toggleDarkMode } = useAuthStore();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } },
  };
  const item = {
    hidden: { opacity: 0, y: 24 },
    show:   { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: "var(--bg-primary)" }}>

      {/* ── Navbar ─────────────────────────────────────────── */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 glass-strong border-b"
        style={{ borderColor: "var(--glass-border)" }}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center glow-indigo"
               style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-syne font-bold text-lg" style={{ color: "var(--text-primary)" }}>
            Skill<span className="text-indigo-400">Sync</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-6 text-sm" style={{ color: "var(--text-muted)" }}>
          {["Features", "Roles", "Stats"].map((s) => (
            <a key={s} href={`#${s.toLowerCase()}`}
               className="hover:text-indigo-400 transition-colors cursor-pointer">
              {s}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleDarkMode}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:bg-white/10"
            style={{ color: "var(--text-muted)" }}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <Link to="/login"
            className="text-sm px-4 py-2 rounded-xl transition-all hover:bg-white/10"
            style={{ color: "var(--text-muted)" }}>
            Sign In
          </Link>
          <Link to="/register"
            className="text-sm px-4 py-2 rounded-xl text-white font-medium transition-all hover:bg-indigo-500 glow-indigo"
            style={{ background: "#6366f1" }}>
            Get Started
          </Link>
        </div>
      </motion.nav>

      {/* ── Hero ───────────────────────────────────────────── */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center px-6 hero-gradient overflow-hidden">
        {/* Floating orbs */}
        <FloatingOrb x="10%"  y="20%"  size={400} color="rgba(99,102,241,0.12)"  delay={0} />
        <FloatingOrb x="70%"  y="10%"  size={300} color="rgba(139,92,246,0.10)"  delay={2} />
        <FloatingOrb x="60%"  y="60%"  size={350} color="rgba(16,185,129,0.08)"  delay={1} />
        <FloatingOrb x="-5%"  y="60%"  size={250} color="rgba(245,158,11,0.07)"  delay={3} />

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }} />

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 text-center max-w-4xl mx-auto"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 glass border rounded-full px-4 py-1.5 text-xs font-medium mb-8"
            style={{ borderColor: "rgba(99,102,241,0.3)", color: "#a5b4fc" }}
          >
            <Sparkles size={12} />
            Campus Placement Management System · DBMS Project
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="font-syne font-black leading-[1.1] mb-6"
            style={{ fontSize: "clamp(2.5rem, 7vw, 5.5rem)", color: "var(--text-primary)" }}
          >
            Match Skills.{" "}
            <span className="gradient-text">Land</span>
            <br />
            Your Dream Job.
          </motion.h1>

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            className="text-lg max-w-2xl mx-auto mb-10 leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            Skill-Sync is a unified placement platform that uses{" "}
            <span className="text-indigo-400 font-medium">SQL-powered skill matching</span> to connect students to
            the right companies — driven by real DBMS: triggers, procedures, and transactions.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="flex flex-col sm:flex-row gap-3 justify-center items-center"
          >
            <Link to="/register">
              <motion.button
                whileHover={{ scale: 1.04, boxShadow: "0 0 30px rgba(99,102,241,0.5)" }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2.5 text-white font-semibold px-7 py-3.5 rounded-2xl transition-all"
                style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
              >
                Get Started Free <ArrowRight size={16} />
              </motion.button>
            </Link>
            <Link to="/login">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 text-sm font-medium px-7 py-3.5 rounded-2xl glass border transition-all hover:border-indigo-500/40"
                style={{ color: "var(--text-primary)", borderColor: "var(--glass-border)" }}
              >
                Sign In
              </motion.button>
            </Link>
          </motion.div>

          {/* Floating cards preview */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="mt-20 relative"
          >
            {/* Mock dashboard preview */}
            <div className="glass-strong rounded-3xl p-1 border max-w-3xl mx-auto overflow-hidden shadow-2xl"
                 style={{ borderColor: "rgba(99,102,241,0.2)" }}>
              {/* Mock topbar */}
              <div className="rounded-t-2xl px-4 py-3 flex items-center gap-2"
                   style={{ background: "rgba(15,23,42,0.8)" }}>
                <div className="w-3 h-3 rounded-full bg-rose-500/70" />
                <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                <div className="flex-1 ml-3 h-5 rounded-full glass max-w-xs" />
              </div>
              {/* Mock cards row */}
              <div className="p-4 grid grid-cols-3 gap-3">
                {[
                  { title: "Software Engineer", company: "Google", score: 96, ctc: "45" },
                  { title: "ML Engineer",       company: "OpenAI", score: 88, ctc: "52" },
                  { title: "Full Stack Dev",    company: "Stripe", score: 72, ctc: "38" },
                ].map((j, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 + i * 0.12 }}
                    className="glass rounded-xl p-3 border"
                    style={{ borderColor: j.score >= 90 ? "rgba(99,102,241,0.5)" : "var(--glass-border)",
                             boxShadow: j.score >= 90 ? "0 0 15px rgba(99,102,241,0.2)" : "none" }}
                  >
                    <p className="font-syne font-bold text-xs" style={{ color: "var(--text-primary)" }}>{j.title}</p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{j.company}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-emerald-400 font-medium">₹{j.ctc} LPA</span>
                      <span className={`text-xs font-bold text-white px-1.5 py-0.5 rounded-lg ${j.score >= 90 ? "match-high" : "match-medium"}`}>
                        {j.score}%
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* ── Stats bar ──────────────────────────────────────── */}
      <section id="stats" className="py-16 px-6 border-t border-b" style={{ borderColor: "var(--border)" }}>
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <p className="font-syne font-black text-4xl" style={{ color: s.color }}>
                {s.value}
              </p>
              <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────── */}
      <section id="features" className="py-24 px-6 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-xs uppercase tracking-widest font-medium text-indigo-400 mb-3 block">Platform</span>
          <h2 className="font-syne font-black text-4xl md:text-5xl mb-4" style={{ color: "var(--text-primary)" }}>
            Built for real-world DBMS
          </h2>
          <p className="text-lg max-w-xl mx-auto" style={{ color: "var(--text-muted)" }}>
            Every feature is backed by production-grade SQL — not just a demo.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {FEATURES.map((f) => (
            <motion.div
              key={f.title}
              variants={item}
              whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
              className="glass rounded-2xl p-6 border flex gap-5 group"
              style={{ borderColor: "var(--glass-border)" }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                style={{ background: `${f.color}22`, border: `1px solid ${f.color}33` }}
              >
                <f.icon size={22} style={{ color: f.color }} />
              </div>
              <div>
                <h3 className="font-syne font-bold text-lg mb-1.5" style={{ color: "var(--text-primary)" }}>
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── Roles ──────────────────────────────────────────── */}
      <section id="roles" className="py-24 px-6 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-xs uppercase tracking-widest font-medium text-emerald-400 mb-3 block">Roles</span>
          <h2 className="font-syne font-black text-4xl md:text-5xl mb-4" style={{ color: "var(--text-primary)" }}>
            One platform, three roles
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ROLES.map((r, i) => (
            <motion.div
              key={r.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className={`glass rounded-2xl p-7 border flex flex-col gap-4 bg-gradient-to-br ${r.bg} ${r.border}`}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: `${r.color}25`, border: `1px solid ${r.color}35` }}
              >
                <r.icon size={22} style={{ color: r.color }} />
              </div>
              <div>
                <h3 className="font-syne font-bold text-xl mb-2" style={{ color: "var(--text-primary)" }}>
                  {r.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{r.desc}</p>
              </div>
              <Link to={r.link} className="mt-auto">
                <motion.button
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-2 text-sm font-semibold transition-colors"
                  style={{ color: r.color }}
                >
                  {r.cta} <ArrowRight size={14} />
                </motion.button>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ─────────────────────────────────────── */}
      <section className="py-24 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto glass rounded-3xl p-12 text-center border relative overflow-hidden"
          style={{ borderColor: "rgba(99,102,241,0.25)" }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/5 pointer-events-none" />
          <Sparkles size={32} className="mx-auto mb-4 text-indigo-400" />
          <h2 className="font-syne font-black text-3xl md:text-4xl mb-4" style={{ color: "var(--text-primary)" }}>
            Ready to get matched?
          </h2>
          <p className="mb-8 text-lg" style={{ color: "var(--text-muted)" }}>
            Join thousands of students and top companies on Skill-Sync today.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/register">
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(99,102,241,0.5)" }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 text-white font-semibold px-8 py-3.5 rounded-2xl"
                style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
              >
                Create Account <ArrowRight size={16} />
              </motion.button>
            </Link>
            <Link to="/login">
              <motion.button
                whileHover={{ scale: 1.03 }}
                className="glass border px-8 py-3.5 rounded-2xl text-sm font-medium transition-all"
                style={{ color: "var(--text-primary)", borderColor: "var(--glass-border)" }}
              >
                Sign In
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer className="border-t py-8 px-6 text-center text-sm" style={{ borderColor: "var(--border)", color: "var(--text-subtle)" }}>
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-5 h-5 rounded-lg flex items-center justify-center"
               style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
            <Zap size={11} className="text-white" />
          </div>
          <span className="font-syne font-bold" style={{ color: "var(--text-primary)" }}>CampusBridge</span>
        </div>
        <p>Campus Placement Management System — DBMS Project</p>
      </footer>
    </div>
  );
}
