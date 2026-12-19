import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Upload, CheckCircle, X, User, BookOpen } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import NotificationBanner from "../../components/NotificationBanner";
import SkillBadge from "../../components/SkillBadge";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";

export default function Profile() {
  const { user } = useAuthStore();
  const [profile, setProfile]         = useState(null);
  const [mySkills, setMySkills]       = useState([]);
  const [allSkills, setAllSkills]     = useState([]);
  const [extracted, setExtracted]     = useState(null);
  const [confirmed, setConfirmed]     = useState(false);
  const [uploading, setUploading]     = useState(false);
  const [confirming, setConfirming]   = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    api.get("/students/profile/me").then((r) => setProfile(r.data)).catch(() => {});
    if (user?.user_id) {
      api.get(`/skills/student/${user.user_id}`).then((r) => setMySkills(r.data)).catch(() => {});
    }
    api.get("/skills/").then((r) => setAllSkills(r.data)).catch(() => {});
  }, [user]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await api.post("/students/resume/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setExtracted(res.data.extracted_skills);
      setSelectedIds(res.data.extracted_skills.map((s) => s.skill_id));
    } catch (err) {
      alert(err.response?.data?.detail || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const toggleSkill = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const confirmSkills = async () => {
    setConfirming(true);
    try {
      await api.post("/skills/student/confirm", selectedIds);
      setConfirmed(true);
      setExtracted(null);
      const res = await api.get(`/skills/student/${user.user_id}`);
      setMySkills(res.data);
    } catch {}
    setConfirming(false);
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />
      <NotificationBanner />
      <main className="ml-16 flex-1 p-8 max-w-4xl page-enter">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-syne text-3xl font-bold" style={{ color: "var(--text-primary)" }}>My Profile</h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass rounded-2xl p-6 border col-span-1"
            style={{ borderColor: "var(--glass-border)" }}
          >
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                 style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
              <User size={28} className="text-white" />
            </div>
            <h2 className="font-syne font-bold text-center text-lg mb-1" style={{ color: "var(--text-primary)" }}>
              {profile?.full_name || user?.username}
            </h2>
            <p className="text-center text-sm mb-4" style={{ color: "var(--text-muted)" }}>{profile?.email}</p>

            {profile && (
              <div className="space-y-2 text-sm">
                {[
                  ["Department", profile.dept_name],
                  ["CGPA", profile.current_cgpa],
                  ["Grad Year", profile.grad_year],
                  ["Applications", profile.total_applications],
                  ["Placements", profile.placements],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span style={{ color: "var(--text-muted)" }}>{k}</span>
                    <span className="font-medium" style={{ color: "var(--text-primary)" }}>{v ?? "—"}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Skills + Resume */}
          <div className="col-span-2 space-y-5">
            {/* Current skills */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass rounded-2xl p-6 border"
              style={{ borderColor: "var(--glass-border)" }}
            >
              <div className="flex items-center gap-2 mb-4">
                <BookOpen size={16} className="text-indigo-400" />
                <h3 className="font-syne font-bold" style={{ color: "var(--text-primary)" }}>My Skills</h3>
                <span className="glass text-xs px-2 py-0.5 rounded-full border ml-1"
                      style={{ color: "var(--text-muted)", borderColor: "var(--glass-border)" }}>
                  {mySkills.length}
                </span>
              </div>
              {mySkills.length === 0 ? (
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  Upload your resume to extract skills automatically.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {mySkills.map((s) => (
                    <SkillBadge key={s.skill_id} skill={s} showCategory />
                  ))}
                </div>
              )}
            </motion.div>

            {/* Resume upload */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass rounded-2xl p-6 border"
              style={{ borderColor: "var(--glass-border)" }}
            >
              <div className="flex items-center gap-2 mb-4">
                <Upload size={16} className="text-emerald-400" />
                <h3 className="font-syne font-bold" style={{ color: "var(--text-primary)" }}>Resume Upload</h3>
              </div>

              <label className="block">
                <div className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all hover:border-indigo-500/50"
                     style={{ borderColor: "var(--glass-border)" }}>
                  <Upload size={24} className="mx-auto mb-2" style={{ color: "var(--text-subtle)" }} />
                  <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                    {uploading ? "Parsing resume…" : "Click to upload PDF"}
                  </p>
                  <p className="text-xs mt-1" style={{ color: "var(--text-subtle)" }}>PDF only · Auto skill extraction</p>
                </div>
                <input type="file" accept=".pdf" className="hidden" onChange={handleUpload} disabled={uploading} />
              </label>

              {/* Success */}
              {confirmed && !extracted && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 flex items-center gap-2 text-sm text-emerald-400"
                >
                  <CheckCircle size={15} /> Skills confirmed and saved!
                </motion.div>
              )}

              {/* Extracted skills review */}
              {extracted && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5"
                >
                  <p className="text-sm font-medium mb-3" style={{ color: "var(--text-primary)" }}>
                    Review extracted skills — uncheck to remove:
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {extracted.map((s) => {
                      const selected = selectedIds.includes(s.skill_id);
                      return (
                        <button
                          key={s.skill_id}
                          onClick={() => toggleSkill(s.skill_id)}
                          className={`skill-tag inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border font-medium transition-all ${
                            selected
                              ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
                              : "opacity-40 line-through border-white/10 text-slate-500"
                          }`}
                        >
                          {selected ? <CheckCircle size={11} /> : <X size={11} />}
                          {s.skill_name}
                        </button>
                      );
                    })}
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={confirmSkills}
                    disabled={confirming}
                    className="flex items-center gap-2 text-white font-medium px-5 py-2.5 rounded-xl disabled:opacity-50"
                    style={{ background: "#10b981" }}
                  >
                    {confirming ? "Saving…" : <><CheckCircle size={14} /> Confirm {selectedIds.length} Skills</>}
                  </motion.button>
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
