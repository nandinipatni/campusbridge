import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, CheckCircle, Layers, Star, X } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import NotificationBanner from "../../components/NotificationBanner";
import SkillExplorerModal from "../../components/SkillExplorerModal";
import api from "../../lib/axios";

export default function PostJob() {
  const [drives, setDrives]         = useState([]);
  const [allSkills, setAllSkills]   = useState([]);
  const [form, setForm] = useState({
    drive_id: "", title: "", description: "", base_pay: "", variable_pay: "0",
    perks: "", min_cgpa: "0",
  });
  const [selectedSkills, setSelectedSkills]     = useState([]);
  const [mandatorySkills, setMandatorySkills]   = useState([]);
  const [modalOpen, setModalOpen]               = useState(false);
  const [loading, setLoading]  = useState(false);
  const [success, setSuccess]  = useState(false);
  const [error, setError]      = useState("");

  useEffect(() => {
    api.get("/drives/company/mine").then((r) => setDrives(r.data || [])).catch(() => {});
    api.get("/skills/").then((r) => setAllSkills(r.data || [])).catch(() => {});
  }, []);

  const removeSkill = (id) => {
    setSelectedSkills((p) => p.filter((s) => s.skill_id !== id));
    setMandatorySkills((p) => p.filter((x) => x !== id));
  };

  const handleModalConfirm = (skills, mandatory) => {
    setSelectedSkills(skills);
    setMandatorySkills(mandatory);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.drive_id) { setError("Please select a drive."); return; }
    setLoading(true);
    setError("");
    try {
      await api.post("/jobs/", {
        ...form,
        drive_id: Number(form.drive_id),
        base_pay: Number(form.base_pay),
        variable_pay: Number(form.variable_pay),
        min_cgpa: Number(form.min_cgpa),
        skill_ids: selectedSkills.map((s) => s.skill_id),
        mandatory_skill_ids: mandatorySkills,
      });
      setSuccess(true);
      setForm({ drive_id: "", title: "", description: "", base_pay: "", variable_pay: "0", perks: "", min_cgpa: "0" });
      setSelectedSkills([]);
      setMandatorySkills([]);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to post job");
    } finally { setLoading(false); }
  };

  const f = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  const inputCls = "w-full glass rounded-xl px-4 py-3 text-sm border transition-all";
  const inputStyle = { background: "var(--glass-bg)", borderColor: "var(--glass-border)", color: "var(--text-primary)" };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />
      <NotificationBanner />
      <main className="ml-16 flex-1 p-8 max-w-3xl page-enter">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-syne text-3xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>Post a Job</h1>
          <p style={{ color: "var(--text-muted)" }}>Create a new job listing for your recruitment drive</p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-8 border" style={{ borderColor: "var(--glass-border)" }}>

          <AnimatePresence>
            {success && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="mb-6 flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm rounded-xl px-4 py-3">
                <CheckCircle size={15} /> Job posted successfully!
              </motion.div>
            )}
            {error && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="mb-6 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm rounded-xl px-4 py-3">
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Drive selector */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wide mb-2" style={{ color: "var(--text-muted)" }}>
                Recruitment Drive *
              </label>
              <select required className={inputCls} style={inputStyle} {...f("drive_id")}>
                <option value="">Select a drive</option>
                {drives.map((d) => (
                  <option key={d.drive_id} value={d.drive_id}
                          style={{ background: "var(--bg-secondary)" }}>
                    {d.drive_name} ({d.status})
                  </option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wide mb-2" style={{ color: "var(--text-muted)" }}>Job Title *</label>
              <input placeholder="e.g. Software Engineer — Backend" required className={inputCls} style={inputStyle} {...f("title")} />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wide mb-2" style={{ color: "var(--text-muted)" }}>Description</label>
              <textarea rows={3} placeholder="Role overview, responsibilities…"
                className={inputCls + " resize-none"} style={inputStyle} {...f("description")} />
            </div>

            {/* Pay row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-2" style={{ color: "var(--text-muted)" }}>Base Pay (₹/yr) *</label>
                <input type="number" min="1" placeholder="e.g. 1200000" required className={inputCls} style={inputStyle} {...f("base_pay")} />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-2" style={{ color: "var(--text-muted)" }}>Variable Pay (₹/yr)</label>
                <input type="number" min="0" placeholder="0" className={inputCls} style={inputStyle} {...f("variable_pay")} />
              </div>
            </div>

            {/* Perks + CGPA */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-2" style={{ color: "var(--text-muted)" }}>Perks</label>
                <input placeholder="Health insurance, WFH…" className={inputCls} style={inputStyle} {...f("perks")} />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-2" style={{ color: "var(--text-muted)" }}>Min CGPA</label>
                <input type="number" min="0" max="10" step="0.1" placeholder="0.0" className={inputCls} style={inputStyle} {...f("min_cgpa")} />
              </div>
            </div>

            {/* Skills section */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wide mb-2" style={{ color: "var(--text-muted)" }}>
                Required Skills
              </label>

              {/* Browse button */}
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all hover:border-indigo-500/40 hover:bg-indigo-500/5 group"
                style={{ background: "var(--glass-bg)", borderColor: "var(--glass-border)" }}
              >
                <span className="flex items-center gap-2.5">
                  <Layers size={15} style={{ color: "var(--text-subtle)" }} />
                  <span className="text-sm" style={{ color: selectedSkills.length ? "var(--text-primary)" : "var(--text-subtle)" }}>
                    {selectedSkills.length > 0
                      ? `${selectedSkills.length} skill${selectedSkills.length !== 1 ? "s" : ""} selected`
                      : "Browse and select skills…"}
                  </span>
                </span>
                <span className="text-xs font-semibold text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  Open Explorer →
                </span>
              </button>

              {/* Selected skill chips */}
              {selectedSkills.length > 0 && (
                <div className="mt-3 space-y-2">
                  <p className="text-[11px]" style={{ color: "var(--text-subtle)" }}>
                    ★&nbsp;= mandatory — used for match score · click chip to remove
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedSkills.map((s) => {
                      const isMandatory = mandatorySkills.includes(s.skill_id);
                      return (
                        <motion.div
                          key={s.skill_id}
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.85 }}
                          className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border font-medium transition-all"
                          style={{
                            background: isMandatory ? "rgba(99,102,241,0.2)"  : "var(--glass-bg)",
                            borderColor: isMandatory ? "rgba(99,102,241,0.5)" : "var(--glass-border)",
                            color: isMandatory ? "#a5b4fc" : "var(--text-muted)",
                          }}
                        >
                          {isMandatory && (
                            <Star size={10} fill="#fbbf24" style={{ color: "#fbbf24" }} />
                          )}
                          {s.skill_name}
                          <button
                            type="button"
                            onClick={() => removeSkill(s.skill_id)}
                            className="ml-0.5 opacity-50 hover:opacity-100 transition-opacity"
                          >
                            <X size={10} />
                          </button>
                        </motion.div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setModalOpen(true)}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-xl border font-medium transition-all hover:border-indigo-500/40 text-indigo-400"
                      style={{ borderColor: "rgba(99,102,241,0.25)", background: "rgba(99,102,241,0.06)" }}
                    >
                      <Layers size={10} /> Edit
                    </button>
                  </div>
                </div>
              )}
            </div>

            <motion.button
              type="submit" disabled={loading}
              whileTap={{ scale: 0.97 }}
              className="w-full flex items-center justify-center gap-2 text-white font-semibold py-3.5 rounded-xl disabled:opacity-50 mt-4"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
            >
              {loading
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><Briefcase size={16} /> Post Job</>}
            </motion.button>
          </form>
        </motion.div>
      </main>

      {/* Skill Explorer Modal */}
      <SkillExplorerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        allSkills={allSkills}
        selectedSkills={selectedSkills}
        mandatorySkills={mandatorySkills}
        onConfirm={handleModalConfirm}
      />
    </div>
  );
}
