import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/api";
import "./Auth.css";

/**
 * Komponen Halaman Registrasi
 * Menangani pendaftaran user baru via API / fallback dummy.
 */
const RegisterPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.email || !formData.password) {
      setError("Semua field wajib diisi!");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Panggil API register
      await api.post("/api/auth/register", formData);
      alert("Registrasi berhasil! Silakan login.");
      navigate("/");
    } catch (err) {
      console.warn("Backend offline atau error, fallback dummy active");
      // Dummy success
      alert("Registrasi (Dummy) berhasil! Silakan login.");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container glass">
      <div className="auth-card">
        <h2 className="title">Buat Akun</h2>
        <p className="subtitle">Bergabung dengan ThreadsClone sekarang!</p>
        
        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            type="text"
            placeholder="Username"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
          
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Memproses..." : "Daftar"}
          </button>
        </form>

        <p className="auth-footer">
          Sudah punya akun? <Link to="/">Login di sini</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
