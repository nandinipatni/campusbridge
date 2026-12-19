import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/authStore";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CandidateDashboard from "./pages/candidate/CandidateDashboard";
import MyApplications from "./pages/candidate/MyApplications";
import Profile from "./pages/candidate/Profile";
import CompanyDashboard from "./pages/company/CompanyDashboard";
import Pipeline from "./pages/company/Pipeline";
import PostJob from "./pages/company/PostJob";
import ManageDrive from "./pages/company/ManageDrive";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CompanyApprovals from "./pages/admin/CompanyApprovals";
import DriveMonitor from "./pages/admin/DriveMonitor";
import SkillLibrary from "./pages/admin/SkillLibrary";

function ProtectedRoute({ children, role }) {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role_type !== role) return <Navigate to="/login" />;
  return children;
}

export default function App() {
  const { darkMode } = useAuthStore();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.remove("light");
    } else {
      document.documentElement.classList.add("light");
    }
  }, [darkMode]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Candidate Routes */}
        <Route path="/candidate" element={<ProtectedRoute role="student"><CandidateDashboard /></ProtectedRoute>} />
        <Route path="/candidate/applications" element={<ProtectedRoute role="student"><MyApplications /></ProtectedRoute>} />
        <Route path="/candidate/profile" element={<ProtectedRoute role="student"><Profile /></ProtectedRoute>} />

        {/* Company Routes */}
        <Route path="/company" element={<ProtectedRoute role="company"><CompanyDashboard /></ProtectedRoute>} />
        <Route path="/company/pipeline" element={<ProtectedRoute role="company"><Pipeline /></ProtectedRoute>} />
        <Route path="/company/post-job" element={<ProtectedRoute role="company"><PostJob /></ProtectedRoute>} />
        <Route path="/company/drives" element={<ProtectedRoute role="company"><ManageDrive /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute role="officer"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/approvals" element={<ProtectedRoute role="officer"><CompanyApprovals /></ProtectedRoute>} />
        <Route path="/admin/drives" element={<ProtectedRoute role="officer"><DriveMonitor /></ProtectedRoute>} />
        <Route path="/admin/skills" element={<ProtectedRoute role="officer"><SkillLibrary /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
