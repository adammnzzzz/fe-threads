import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { extractHashtags } from "../utils/hashtag.js";

const DashboardPage = ({ onLogout }) => {
  const navigate = useNavigate();
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [file, setFile] = useState(null);
  

  const handleLogout = () => {
    console.log("Klik Logout")

    onLogout(); // hapus user dari App
    navigate("/"); // balik ke login
  };

  const user = JSON.parse(localStorage.getItem("user"));

  const dummyThreads = [
  {
    id: 1,
    content: "Halo ini thread pertama 🔥",
    user: { username: "ihsan" },
  },
  {
    id: 2,
    content: "Belajar React itu seru 😎",
    user: { username: "budi" },
  },
    ];
  
  const handleCreatePost = async () => {
  if (!content && !image && !file) {
    alert("Post tidak boleh kosong!");
    return;
  }

  try {
    const formData = new FormData();
    formData.append("content", content);

    if (image) formData.append("images", image);
    if (file) formData.append("file", file);

    // 🔥 coba kirim ke backend
    // await api.post("/api/threads", formData);

    console.log("POST KE BACKEND:", content, image, file);

    alert("Post berhasil!");

  } catch (err) {
    console.log("Backend offline, pakai dummy");

    alert("Post (dummy) berhasil!");
  }
};

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Dashboard</h2>
      <button onClick={handleLogout}>Logout</button>

      <div style={{ marginTop: "20px" }}>
  <h3>Buat Post</h3>

  <textarea
    placeholder="Apa yang sedang kamu pikirkan?"
    value={content}
    maxLength={250}
    onChange={(e) => setContent(e.target.value)}
    style={{ width: "100%", height: "80px" }}
  />

  <p>{content.length}/250</p>

  <input
    type="file"
    accept="image/*"
    onChange={(e) => setImage(e.target.files[0])}
  />

  <br /><br />

  <input
    type="file"
    onChange={(e) => setFile(e.target.files[0])}
  />

  <br /><br />

  <button onClick={handleCreatePost}>Post</button>
    </div>

      <div style={{ marginTop: "20px" }}>
      {dummyThreads.map((thread) => (
        <div
          key={thread.id}
          style={{
            border: "1px solid #ccc",
            padding: "10px",
            marginBottom: "10px",
          }}
        >
          <h4>@{thread.user.username}</h4>
          <p>{thread.content}</p>
        </div>
      ))}
    </div>
    </div>

    
  );
};

export default DashboardPage;