import { useState, useEffect } from "react";
import api from "../utils/api";
import { getDummyThreads, saveDummyThreads } from "../utils/helpers";
import InputForm from "../components/InputForm";
import PostCard from "../components/PostCard";

/**
 * Halaman DashboardUtama (Timeline)
 * Menampilkan dan mengelola postingan baru (Threads).
 * Termasuk sistem filter menggunakan keyword pencarian.
 */
const DashboardPage = ({ user }) => {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterKeyword, setFilterKeyword] = useState("");

  const loadThreads = async () => {
    try {
      // Tunggu API nyata
      const res = await api.get("/api/threads");
      // Asumsi res.data.data adalah array of threads
      if(Array.isArray(res.data?.data)) {
        setThreads(res.data.data);
      } else if (Array.isArray(res.data)){
        setThreads(res.data);
      }
    } catch (err) {
      console.warn("API Gagal, fallback ke dummy data");
      setThreads(getDummyThreads());
    }
  };

  useEffect(() => {
    loadThreads();
  }, []);

  const handleCreatePost = async (formData) => {
    setLoading(true);
    try {
      const payload = new FormData();
      payload.append("content", formData.content);
      
      if (formData.images && formData.images.length > 0) {
        // API documentation states multiple images via array
        Array.from(formData.images).forEach(file => {
          payload.append("images", file);
        });
      }
      
      if (formData.otherFile) {
        // Wrap document file into same form-data as requested
        payload.append("file", formData.otherFile); 
      }

      await api.post("/api/threads", payload);
      alert("Postingan berhasil dibuat!");
      loadThreads();
    } catch (err) {
      console.warn("Fallback creation...");
      
      // Proses Fallback Dummy Creation
      const newThread = {
        id: "dummy-t-" + Date.now(),
        content: formData.content,
        user: user,
        createdAt: new Date().toISOString(),
        replies: [],
        images: formData.images ? Array.from(formData.images).map(f => URL.createObjectURL(f)) : [],
        files: formData.otherFile ? [{ name: formData.otherFile.name, url: URL.createObjectURL(formData.otherFile) }] : []
      };
      
      const current = getDummyThreads();
      const updated = [newThread, ...current];
      saveDummyThreads(updated);
      setThreads(updated);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (id) => {
    try {
      await api.delete(`/api/threads/${id}`);
      loadThreads();
    } catch (err) {
      const current = getDummyThreads().filter(t => t.id !== id);
      saveDummyThreads(current);
      setThreads(current);
    }
  };

  const handleEditPost = async (id, newContent) => {
    try {
      await api.patch(`/api/threads/${id}`, { content: newContent });
      loadThreads();
    } catch (err) {
      const current = getDummyThreads().map(t => t.id === id ? { ...t, content: newContent } : t);
      saveDummyThreads(current);
      setThreads(current);
    }
  };

  // 1. Urutkan dari yang terbaru (Newest First)
  const sortedThreads = [...threads].sort((a, b) => {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  // 2. Filter dengan Keyword / Hashtag
  const filteredThreads = sortedThreads.filter(t => 
    t.content?.toLowerCase().includes(filterKeyword.toLowerCase())
  );

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <InputForm onSubmit={handleCreatePost} isLoading={loading} />
      </div>

      <div className="card glass filter-section" style={{ padding: "12px", marginBottom: "20px" }}>
        <input 
          type="text" 
          placeholder="🔍 Cari hashtag... (contoh: #react)" 
          value={filterKeyword}
          onChange={(e) => setFilterKeyword(e.target.value)}
          style={{ width: "100%", padding: "10px" }}
        />
      </div>

      <div className="threads-feed">
        {filteredThreads.length === 0 ? (
          <p style={{ textAlign: "center", color: "var(--text-300)", padding: "20px" }}>
            Tidak ada postingan yang ditemukan.
          </p>
        ) : (
          filteredThreads.map(thread => (
            <PostCard 
              key={thread.id} 
              thread={thread} 
              currentUser={user} 
              onDelete={handleDeletePost}
              onEdit={handleEditPost}
              onHashtagClick={(hashtag) => setFilterKeyword(hashtag)}
            />
          ))
        )}
      </div>
    </>
  );
};

export default DashboardPage;