import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Search, Tag } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import NotificationBanner from "../../components/NotificationBanner";
import api from "../../lib/axios";
import { getSkillCategoryColor } from "../../lib/utils";

const CATEGORIES = [
  "Programming","Frontend","Backend","Database","DevOps",
  "Cloud","Tools","AI/ML","Data Science","Soft Skill","General",
];

export default function SkillLibrary() {
  const [skills, setSkills]       = useState([]);
  const [search, setSearch]       = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [newSkill, setNewSkill]   = useState({ skill_name: "", category: "Programming" });
  const [adding, setAdding]       = useState(false);
  const [deleting, setDeleting]   = useState({});
  const [error, setError]         = useState("");
  const [loading, setLoading]     = useState(true);

  useEffect(() => { fetchSkills(); }, []);

  const fetchSkills = () => {
    api.get("/skills/")
      .then((r) => setSkills(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const addSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.skill_name.trim()) return;
    setAdding(true);
    setError("");
    try {
      const res = await api.post("/skills/", newSkill);
      setSkills((p) => [...p, { ...newSkill, skill_id: res.data.skill_id }].sort((a,b) => a.skill_name.localeCompare(b.skill_name)));
      setNewSkill({ skill_name: "", category: "Programming" });
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to add skill");
    } finally { setAdding(false); }
  };

  const deleteSkill = async (id) => {
    if (!window.confirm("Delete this skill?")) return;
    setDeleting((p) => ({ ...p, [id]: true }));
    try {
      await api.delete(`/skills/${id}`);
      setSkills((p) => p.filter((s) => s.skill_id !== id));
    } catch (err) {
      alert(err.response?.data?.detail || "Delete failed");
    } finally {
      setDeleting((p) => { const n = { ...p }; delete n[id]; return n; });
    }
  };

  const allCats = ["all", ...CATEGORIES];
  const filtered = skills.filter((s) => {
    const matchSearch = s.skill_name.toLowerCase().includes(search.toLowerCase());
    const matchCat    = catFilter === "all" || s.category === catFilter;
    return matchSearch && matchCat;
  });

  const grouped = filtered.reduce((acc, s) => {
    const c = s.category || "General";
    if (!acc[c]) acc[c] = [];
    acc[c].push(s);
    return acc;
  }, {});

  const inputStyle = {
    background: "var(--glass-bg)",
    borderColor: "var(--glass-border)",
    color: "var(--text-primary)",
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />
      <NotificationBanner />
      <main className="ml-16 flex-1 p-8 max-w-5xl page-enter">

        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-syne text-3xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>
            Skill Library
          </h1>
          <p style={{ color: "var(--text-muted)" }}>{skills.length} skills in the master list</p>
        </motion.div>

        {/* Add skill form */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass rounded-2xl p-6 border mb-6"
          style={{ borderColor: "var(--glass-border)" }}
        >
          <h2 className="font-syne font-bold mb-4" style={{ color: "var(--text-primary)" }}>
            Add New Skill
          </h2>
          {error && <p className="text-rose-400 text-sm mb-3">{error}</p>}
          <form onSubmit={addSkill} className="flex gap-3 flex-wrap">
            <input
              value={newSkill.skill_name}
              onChange={(e) => setNewSkill({ ...newSkill, skill_name: e.target.value })}
              placeholder="Skill name (e.g. Rust, GraphQL)"
              required
              className="flex-1 min-w-48 glass rounded-xl px-4 py-2.5 text-sm border transition-all"
              style={inputStyle}
            />
            <select
              value={newSkill.category}
              onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
              className="glass rounded-xl px-4 py-2.5 text-sm border"
              style={inputStyle}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <motion.button
              type="submit" disabled={adding} whileTap={{ scale: 0.96 }}
              className="flex items-center gap-2 text-white font-medium px-5 py-2.5 rounded-xl disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
            >
              {adding
                ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><Plus size={15} /> Add Skill</>
              }
            </motion.button>
          </form>
        </motion.div>

        {/* Search + category filter */}
        <div className="flex gap-3 mb-5 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--text-subtle)" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search skills…"
              className="w-full glass rounded-xl pl-10 pr-4 py-2.5 text-sm border transition-all"
              style={inputStyle}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {allCats.map((c) => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                className="text-xs font-medium px-3 py-2 rounded-xl border transition-all capitalize"
                style={{
                  background: catFilter === c ? "rgba(99,102,241,0.2)" : "var(--glass-bg)",
                  borderColor: catFilter === c ? "rgba(99,102,241,0.5)" : "var(--glass-border)",
                  color: catFilter === c ? "#a5b4fc" : "var(--text-muted)",
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Skill grid grouped by category */}
        {loading ? (
          <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
            {[...Array(15)].map((_, i) => (
              <div key={i} className="glass rounded-xl h-9 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20" style={{ color: "var(--text-muted)" }}>
            <Tag size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-syne text-xl">No skills found</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([cat, catSkills], ci) => (
              <motion.div
                key={cat}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: ci * 0.06 }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="font-syne font-bold text-sm uppercase tracking-wider"
                      style={{ color: "var(--text-muted)" }}>
                    {cat}
                  </h3>
                  <span className="glass text-xs px-2 py-0.5 rounded-full border"
                        style={{ color: "var(--text-subtle)", borderColor: "var(--glass-border)" }}>
                    {catSkills.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <AnimatePresence>
                    {catSkills.map((s) => (
                      <motion.div
                        key={s.skill_id}
                        layout
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.7, transition: { duration: 0.15 } }}
                        className={`group inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border font-medium skill-tag ${getSkillCategoryColor(s.category)}`}
                      >
                        <span>{s.skill_name}</span>
                        <button
                          onClick={() => deleteSkill(s.skill_id)}
                          disabled={!!deleting[s.skill_id]}
                          className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-rose-300 ml-0.5 flex-shrink-0"
                          title="Delete skill"
                        >
                          {deleting[s.skill_id]
                            ? <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                            : <Trash2 size={10} />
                          }
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
