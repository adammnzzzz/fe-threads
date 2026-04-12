import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { getDummyThreads, saveDummyThreads } from "../utils/helpers";
import InputForm from "../components/InputForm";
import PostCard from "../components/PostCard";

/**
 * Halaman Detail Post
 * Menampilkan detail spesifik dari sebuah thread dan daftar komentar/reply.
 */
const PostDetailPage = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [thread, setThread] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadThread = async () => {
    setLoading(true);
    try {
      // API documentation missing detailed thread get. Assuming /api/threads/:id based on standard REST
      const res = await api.get(`/api/threads/${id}`);
      setThread(res.data.data || res.data);
    } catch (err) {
      console.warn("API Detail Thread Gagal, fallback dummy");
      const allThreads = getDummyThreads();
      const found = allThreads.find(t => t.id === id);
      if (found) {
        setThread(found);
      } else {
        alert("Postingan tidak ditemukan.");
        navigate("/dashboard");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadThread();
  }, [id]);

  const handleReply = async (formData) => {
    try {
      const payload = new FormData();
      payload.append("content", formData.content);
      payload.append("parentId", id); // Indikator reply (komentar)
      
      if (formData.images && formData.images.length > 0) {
        Array.from(formData.images).forEach(file => payload.append("images", file));
      }
      
      if (formData.otherFile) {
        payload.append("file", formData.otherFile); 
      }

      await api.post("/api/threads", payload);
      alert("Komentar terkirim!");
      loadThread();
    } catch (err) {
      console.warn("Fallback balasan dummy");
      const allThreads = getDummyThreads();
      const targetIndex = allThreads.findIndex(t => t.id === id);
      if (targetIndex !== -1) {
        const newReply = {
          id: "dummy-rep-" + Date.now(),
          content: formData.content,
          user: user,
          createdAt: new Date().toISOString(),
          images: formData.images ? Array.from(formData.images).map(f => URL.createObjectURL(f)) : [],
          files: formData.otherFile ? [{ name: formData.otherFile.name, url: URL.createObjectURL(formData.otherFile) }] : []
        };
        allThreads[targetIndex].replies = [newReply, ...(allThreads[targetIndex].replies || [])];
        saveDummyThreads(allThreads);
        setThread(allThreads[targetIndex]);
      }
    }
  };

  const handleDeleteReply = async (replyId) => {
    try {
      await api.delete(`/api/threads/${replyId}`);
      loadThread();
    } catch (err) {
      const allThreads = getDummyThreads();
      const targetIndex = allThreads.findIndex(t => t.id === id);
      if (targetIndex !== -1) {
        allThreads[targetIndex].replies = allThreads[targetIndex].replies.filter(r => r.id !== replyId);
        saveDummyThreads(allThreads);
        setThread(allThreads[targetIndex]);
      }
    }
  };

  const handleEditReply = async (replyId, newContent) => {
    try {
      await api.patch(`/api/threads/${replyId}`, { content: newContent });
      loadThread();
    } catch (err) {
      const allThreads = getDummyThreads();
      const targetIndex = allThreads.findIndex(t => t.id === id);
      if (targetIndex !== -1) {
        allThreads[targetIndex].replies = allThreads[targetIndex].replies.map(
          r => r.id === replyId ? { ...r, content: newContent } : r
        );
        saveDummyThreads(allThreads);
        setThread(allThreads[targetIndex]);
      }
    }
  };

  const handleEditMainThread = async (threadId, newContent) => {
    try {
      await api.patch(`/api/threads/${threadId}`, { content: newContent });
      loadThread();
    } catch (err) {
      const allThreads = getDummyThreads();
      const targetIndex = allThreads.findIndex(t => t.id === threadId);
      if (targetIndex !== -1) {
        allThreads[targetIndex].content = newContent;
        saveDummyThreads(allThreads);
        setThread({ ...allThreads[targetIndex] });
      }
    }
  };

  if (loading) return <div style={{ textAlign: "center", marginTop: "40px" }}>Memuat postingan...</div>;
  if (!thread) return null;

  // Sorting balasan dari Terbaru (Newest First) per requirement
  const sortedReplies = [...(thread.replies || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <>
      <div style={{ marginBottom: "16px" }}>
        <button className="btn-danger" onClick={() => navigate(-1)}>← Kembali</button>
      </div>

      <div style={{ marginBottom: "20px" }}>
        {/* Parent Thread render utuh, tapi gak bisa di-delete dari detail ini krn redirect harus dihandle, biar simple pakai mode "isDetail" */}
        <PostCard thread={thread} currentUser={user} isDetail={true} onDelete={() => { alert('Hapus dari dashboard'); navigate('/dashboard'); }} onEdit={handleEditMainThread} />
      </div>

      <div style={{ marginBottom: "20px" }}>
        <h3>Balasan</h3>
        <InputForm onSubmit={handleReply} placeholder="Berikan komentar Anda..." />
      </div>

      <div className="replies-list">
        {sortedReplies.length === 0 ? (
          <p style={{ textAlign: "center", color: "var(--text-300)" }}>Belum ada komentar.</p>
        ) : (
          sortedReplies.map(reply => (
            <PostCard 
              key={reply.id} 
              thread={reply} 
              currentUser={user} 
              onDelete={handleDeleteReply}
              onEdit={handleEditReply}
            />
          ))
        )}
      </div>
    </>
  );
};

export default PostDetailPage;
