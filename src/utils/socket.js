import { io } from "socket.io-client";

// Gunakan URL yang sama dengan REST API (api.js)
// Ganti URL ini setiap kali ngrok dijalankan ulang
const SOCKET_URL = import.meta.env.VITE_API_URL || "https://c912-2001-448a-20e0-6fa1-58a9-d588-1930-aed5.ngrok-free.app";

const socket = io(SOCKET_URL, {
  autoConnect: false, // Menunggu instruksi join setelah login
  extraHeaders: {
    "ngrok-skip-browser-warning": "69420", // Bypass ngrok interstitial page
  },
});

export default socket;
