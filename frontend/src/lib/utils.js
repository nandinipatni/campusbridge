export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function formatCTC(amount) {
  return (amount / 100000).toFixed(1);
}

export function getMatchColor(score) {
  if (score >= 90) return "match-high";
  if (score >= 60) return "match-medium";
  return "match-low";
}

export function getStatusColor(status) {
  const map = {
    applied: "text-slate-400 bg-slate-400/10 border-slate-400/20",
    screening: "text-blue-400 bg-blue-400/10 border-blue-400/20",
    interviewing: "text-amber-400 bg-amber-400/10 border-amber-400/20",
    offered: "text-purple-400 bg-purple-400/10 border-purple-400/20",
    hired: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    rejected: "text-rose-400 bg-rose-400/10 border-rose-400/20",
  };
  return map[status] || "text-slate-400 bg-slate-400/10";
}

export function getSkillCategoryColor(category) {
  const map = {
    Programming: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    Frontend: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    Backend: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
    Database: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    DevOps: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    Cloud: "bg-sky-500/20 text-sky-300 border-sky-500/30",
    Tools: "bg-slate-500/20 text-slate-300 border-slate-500/30",
    "AI/ML": "bg-pink-500/20 text-pink-300 border-pink-500/30",
    "Data Science": "bg-teal-500/20 text-teal-300 border-teal-500/30",
    "Soft Skill": "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    General: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  };
  return map[category] || "bg-slate-500/20 text-slate-300 border-slate-500/30";
}
