import { NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import {
  Home, Briefcase, User, BarChart2, Users,
  CheckCircle, Settings, LogOut, BookOpen, Building2,
  Zap, Sun, Moon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const navItems = {
  student: [
    { to: "/candidate",              icon: Home,        label: "Discover"      },
    { to: "/candidate/applications", icon: Briefcase,   label: "Applications"  },
    { to: "/candidate/profile",      icon: User,        label: "Profile"       },
  ],
  company: [
    { to: "/company",          icon: Home,      label: "Dashboard" },
    { to: "/company/pipeline", icon: Users,     label: "Pipeline"  },
    { to: "/company/post-job", icon: Briefcase, label: "Post Job"  },
    { to: "/company/drives",   icon: BookOpen,  label: "Drives"    },
  ],
  officer: [
    { to: "/admin",            icon: BarChart2,  label: "Overview"  },
    { to: "/admin/approvals",  icon: CheckCircle,label: "Approvals" },
    { to: "/admin/drives",     icon: Building2,  label: "Drives"    },
    { to: "/admin/skills",     icon: Settings,   label: "Skills"    },
  ],
};

export default function Sidebar() {
  const { user, logout, darkMode, toggleDarkMode } = useAuthStore();
  const navigate = useNavigate();
  const items = navItems[user?.role_type] || [];

  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="fixed left-0 top-0 h-full w-16 flex flex-col items-center py-5 gap-4 glass-strong border-r z-50"
      style={{ borderColor: "var(--glass-border)" }}
    >
      {/* Logo */}
      <motion.div
        whileHover={{ scale: 1.08, rotate: 3 }}
        className="w-10 h-10 rounded-xl flex items-center justify-center font-syne font-black text-white text-sm cursor-pointer glow-indigo"
        style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
        onClick={() => navigate("/")}
        title="Skill-Sync"
      >
        <Zap size={18} />
      </motion.div>

      {/* Nav items */}
      <nav className="flex flex-col gap-1.5 flex-1 mt-2">
        {items.map(({ to, icon: Icon, label }, i) => (
          <motion.div
            key={to}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 * i }}
          >
            <NavLink
              to={to}
              end
              title={label}
              className={({ isActive }) =>
                `w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 group relative
                ${isActive
                  ? "bg-indigo-600 text-white glow-indigo shadow-lg"
                  : "text-slate-400 hover:text-white hover:bg-white/10"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={17} />
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute -right-0.5 w-0.5 h-6 rounded-full bg-indigo-400"
                    />
                  )}
                </>
              )}
            </NavLink>
          </motion.div>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="flex flex-col gap-1.5 items-center">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={toggleDarkMode}
          title={darkMode ? "Light mode" : "Dark mode"}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-amber-400 hover:bg-amber-400/10 transition-all"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => { logout(); navigate("/login"); }}
          title="Logout"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
        >
          <LogOut size={16} />
        </motion.button>
      </div>
    </motion.aside>
  );
}
