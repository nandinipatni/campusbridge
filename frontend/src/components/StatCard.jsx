import { motion } from "framer-motion";

export default function StatCard({ label, value, icon: Icon, color = "indigo", delay = 0, trend, subtitle }) {
  const colorMap = {
    indigo:  { border: "#6366f1", glow: "rgba(99,102,241,0.2)",  icon: "bg-indigo-500/20 text-indigo-400" },
    emerald: { border: "#10b981", glow: "rgba(16,185,129,0.2)",  icon: "bg-emerald-500/20 text-emerald-400" },
    amber:   { border: "#f59e0b", glow: "rgba(245,158,11,0.2)",  icon: "bg-amber-500/20 text-amber-400" },
    rose:    { border: "#f43f5e", glow: "rgba(244,63,94,0.2)",   icon: "bg-rose-500/20 text-rose-400" },
    blue:    { border: "#3b82f6", glow: "rgba(59,130,246,0.2)",  icon: "bg-blue-500/20 text-blue-400" },
    purple:  { border: "#8b5cf6", glow: "rgba(139,92,246,0.2)", icon: "bg-purple-500/20 text-purple-400" },
  };
  const c = colorMap[color] || colorMap.indigo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="glass rounded-2xl p-5 flex flex-col gap-3 border-l-2 relative overflow-hidden"
      style={{ borderLeftColor: c.border }}
    >
      {/* Subtle glow bg */}
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-30 pointer-events-none"
           style={{ background: c.glow }} />

      <div className="flex items-start justify-between">
        <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>{label}</p>
        {Icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${c.icon}`}>
            <Icon size={15} />
          </div>
        )}
      </div>

      <div>
        <p className="font-syne text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
          {value ?? <span className="text-xl opacity-40">—</span>}
        </p>
        {subtitle && (
          <p className="text-xs mt-1" style={{ color: "var(--text-subtle)" }}>{subtitle}</p>
        )}
      </div>

      {trend != null && (
        <span className={`text-xs font-medium ${trend >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
          {trend >= 0 ? "↑" : "↓"} {Math.abs(trend)}% this month
        </span>
      )}
    </motion.div>
  );
}
