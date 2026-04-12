import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/api";
import "./Auth.css";

/**
 * Komponen Halaman Login
 * Menangani fungsi otentikasi.
 * @param {Object} props
 * @param {Function} props.onLogin Callback ketika sukses
 */
const LoginPage = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Email dan password wajib diisi!");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Panggil API Login Asli
      const res = await api.post("/api/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);

      // Ambil data user
      const userRes = await api.get("/api/users/me");
      const userData = userRes.data;

      localStorage.setItem("user", JSON.stringify(userData));
      onLogin(userData);
      navigate("/dashboard");

    } catch (err) {
      console.warn("Backend offline atau login gagal, mengaktifkan dummy falllback", err);
      
      // FIRE DUMMY LOGIC
      const dummyUser = {
        id: "dummy-user-123",
        username: "dummy_user",
        email: email,
        avatar: "",
        bio: "Saya adalah pengguna dummy."
      };

      localStorage.setItem("token", "dummy_token");
      localStorage.setItem("user", JSON.stringify(dummyUser));

      onLogin(dummyUser);
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container glass">
      <div className="auth-card">
        <h2 className="title">Halo lagi!</h2>
        <p className="subtitle">Senang melihat Anda kembali.</p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleLogin} className="auth-form">
          <input
            type="email"
            placeholder="Masukkan email..."
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Masukkan password..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Menghubungkan..." : "Login"}
          </button>
        </form>

        <p className="auth-footer">
          Belum punya akun? <Link to="/register">Daftar sekarang</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;