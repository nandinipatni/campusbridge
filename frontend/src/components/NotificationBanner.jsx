import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, Info, AlertTriangle, XCircle, X } from "lucide-react";
import api from "../lib/axios";
import { useAuthStore } from "../store/authStore";

const icons = {
  success: <CheckCircle size={15} className="text-emerald-400 flex-shrink-0" />,
  info:    <Info size={15} className="text-blue-400 flex-shrink-0" />,
  warning: <AlertTriangle size={15} className="text-amber-400 flex-shrink-0" />,
  error:   <XCircle size={15} className="text-rose-400 flex-shrink-0" />,
};

const colors = {
  success: "border-emerald-500/30 bg-emerald-500/10",
  info:    "border-blue-400/30 bg-blue-400/10",
  warning: "border-amber-400/30 bg-amber-400/10",
  error:   "border-rose-400/30 bg-rose-400/10",
};

export default function NotificationBanner() {
  const { user } = useAuthStore();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) return;
    const fetchNotifs = async () => {
      try {
        const res = await api.get("/notifications/");
        const unread = res.data.filter((n) => !n.is_read).slice(0, 3);
        setNotifications(unread);
      } catch {}
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const dismiss = async (id) => {
    try { await api.patch(`/notifications/${id}/read`); } catch {}
    setNotifications((prev) => prev.filter((n) => n.notification_id !== id));
  };

  return (
    <div className="fixed top-4 right-4 z-[200] flex flex-col gap-2 w-80 pointer-events-none">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.notification_id}
            initial={{ opacity: 0, x: 60, scale: 0.93 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.93, transition: { duration: 0.2 } }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className={`glass rounded-2xl px-4 py-3 border flex items-start gap-3 pointer-events-auto shadow-xl ${colors[n.type]}`}
          >
            <span className="mt-0.5">{icons[n.type]}</span>
            <p className="text-sm flex-1 leading-snug" style={{ color: "var(--text-primary)" }}>
              {n.message}
            </p>
            <button
              onClick={() => dismiss(n.notification_id)}
              className="mt-0.5 transition-colors"
              style={{ color: "var(--text-subtle)" }}
            >
              <X size={13} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
