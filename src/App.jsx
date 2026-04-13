import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import PostDetailPage from "./pages/PostDetailPage";
import Navbar from "./components/Navbar";
import { Toaster, toast } from "react-hot-toast";
import socket from "./utils/socket";

/**
 * Komponen Utama Aplikasi (Entry Point Routing)
 */
function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Cek sesi user saat aplikasi dimuat
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      // Connect socket if user exists
      connectSocket(parsedUser.id);
    }
    setLoading(false);
    
    return () => {
      socket.disconnect();
    };
  }, []);

  const connectSocket = (userId) => {
    socket.connect();
    socket.emit("join", userId);
    
    socket.off("newNotification"); // Avoid duplicate listeners
    socket.on("newNotification", (notification) => {
      toast.success(notification.message, {
        duration: 4000,
        position: "top-right",
        style: {
          background: "rgba(20, 20, 20, 0.8)",
          color: "#fff",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        },
      });
    });
  };

  const handleLogin = (data) => {
    setUser(data);
    connectSocket(data.id);
  };

  const handleLogout = () => {
    socket.disconnect();
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
  };

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-white/10 border-t-white rounded-full animate-spin" />
    </div>
  );

  return (
    <BrowserRouter>
      <Toaster />
      {/* Tampilkan Navbar secara global jika user sudah login */}
      {user && <Navbar user={user} onLogout={handleLogout} />}

      <div className="bg-background min-h-screen">
        <Routes>
          {/* Rute Publik */}
          <Route
            path="/"
            element={!user ? <LoginPage onLogin={handleLogin} /> : <Navigate to="/dashboard" />}
          />
          <Route
            path="/register"
            element={!user ? <RegisterPage /> : <Navigate to="/dashboard" />}
          />

          {/* Rute Privat */}
          <Route
            path="/dashboard"
            element={user ? <DashboardPage user={user} /> : <Navigate to="/" />}
          />
          <Route
            path="/profile"
            element={user ? <ProfilePage user={user} /> : <Navigate to="/" />}
          />
          <Route
            path="/profile/:id"
            element={user ? <ProfilePage user={user} /> : <Navigate to="/" />}
          />
          <Route
            path="/thread/:id"
            element={user ? <PostDetailPage user={user} /> : <Navigate to="/" />}
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
};

export default App;