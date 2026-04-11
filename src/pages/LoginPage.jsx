import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api.js"; // ⬅️ WAJIB (axios config)

const LoginPage = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

 const handleLogin = async () => {
//   if (!email || !password) {
//     alert("Email dan password wajib diisi!");
//     return;
//   }

  try {
    // 🔥 coba login ke backend
    const res = await api.post("/api/auth/login", {
      email,
      password,
    });

    const token = res.data.token;
    localStorage.setItem("token", token);

    // ambil user
    const userRes = await api.get("/api/users/me");
    const userData = userRes.data;

    localStorage.setItem("user", JSON.stringify(userData));
    onLogin(userData);
    navigate("/dashboard");

  } catch (err) {
    console.log("Backend offline, pakai dummy login");
    console.log(err);

    // 🔥 DUMMY LOGIN (SIMULASI)
    const dummyUser = {
      id: 1,
      username: "dummy_user",
      email: email,
      password: password,
    };

    // simpan seolah-olah login berhasil
    localStorage.setItem("token", "dummy_token");
    localStorage.setItem("user", JSON.stringify(dummyUser));

    // tetap masuk ke app
    onLogin(dummyUser);
    navigate("/dashboard");

    onLogin(userData);
navigate("/dashboard");
  }
};

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h2>Login</h2>

      <input
        type="email"
        placeholder="Masukkan email..."
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <br /><br />

      <input
        type="password"
        placeholder="Masukkan password..."
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <br /><br />

      <button onClick={handleLogin}>Login</button>
    </div>
  );
};

export default LoginPage;