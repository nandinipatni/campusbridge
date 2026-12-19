import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000/api" });

api.interceptors.request.use((config) => {
  // Try localStorage first (set explicitly on login), then fall back to Zustand persisted store
  let token = localStorage.getItem("skillsync_token");
  if (!token) {
    try {
      const persisted = JSON.parse(localStorage.getItem("skillsync_auth") || "{}");
      token = persisted?.state?.token || null;
    } catch {}
  }
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Only force-redirect on 401 if we are NOT already on the login or register page
    if (err.response?.status === 401) {
      const path = window.location.pathname;
      if (path !== "/login" && path !== "/register" && path !== "/") {
        localStorage.removeItem("skillsync_token");
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export default api;
