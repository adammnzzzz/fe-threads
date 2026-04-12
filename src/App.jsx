import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import PostDetailPage from "./pages/PostDetailPage";
import Navbar from "./components/Navbar";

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
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (data) => {
    setUser(data);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
  };

  if (loading) return <div>Loading...</div>;

  return (
    <BrowserRouter>
      {/* Tampilkan Navbar secara global jika user sudah login */}
      {user && <Navbar user={user} onLogout={handleLogout} />}

      <div className={user ? "container" : ""}>
        <div className={user ? "main-content" : ""}>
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
              element={user ? <ProfilePage user={user} setUser={setUser} /> : <Navigate to="/" />}
            />
            <Route
              path="/post/:id"
              element={user ? <PostDetailPage user={user} /> : <Navigate to="/" />}
            />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;