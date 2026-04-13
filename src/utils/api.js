import axios from "axios";

const api = axios.create({
  baseURL: "https://980a-103-118-106-226.ngrok-free.app",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Bypass Ngrok Interstitial
  config.headers["ngrok-skip-browser-warning"] = "69420";

  return config;
});

export default api;