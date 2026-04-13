import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, Search, X } from "lucide-react";
import api from "../utils/api";
import InputForm from "../components/InputForm";
import PostCard from "../components/PostCard";

/**
 * Komponen PostDetailPage (Halaman Detail Thread & Komentar)
 *
 * Menampilkan detail satu thread beserta seluruh komentar/balasannya.
 * Fitur:
 * - Lihat detail postingan utama
 * - Kirim komentar (teks, gambar, file, hashtag)
 * - Edit & hapus komentar (jika pemilik)
 * - Filter komentar berdasarkan kata kunci atau hashtag
 * - Komentar diurutkan dari yang terbaru
 */
const PostDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // State thread utama
  const [thread, setThread] = useState(null);
  // State loading saat mengambil data
  const [loading, setLoading] = useState(true);
  // State kata kunci filter komentar
  const [filterKeyword, setFilterKeyword] = useState("");

  /**
   * Mengambil detail thread beserta daftar balasan dari API.
   * Balasan diurutkan berdasarkan waktu terbaru.
   */
  const fetchThreadDetail = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/threads/${id}`);
      const data = res.data.data || res.data;

      // Urutkan balasan dari terbaru
      if (data && data.replies) {
        data.replies = [...data.replies].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
      }

      setThread(data);
    } catch (err) {
      console.error("Failed to fetch thread detail:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreadDetail();
  }, [id]);

  /**
   * Mengirim komentar/balasan baru pada thread ini.
   * Setelah berhasil, refresh data thread untuk menampilkan balasan terbaru.
   * @param {FormData} formData - Data komentar (konten, gambar, file)
   */
  const handleReply = async (formData) => {
    try {
      await api.post(`/api/threads/${id}/reply`, formData);
      fetchThreadDetail();
    } catch (err) {
      console.error("Reply failed:", err);
      alert("Gagal mengirim balasan.");
    }
  };

  /**
   * Menghapus komentar dari state lokal secara optimistic.
   * @param {string} replyId - ID komentar yang dihapus
   */
  const handleDeleteReply = (replyId) => {
    setThread((prev) => ({
      ...prev,
      replies: prev.replies.filter((r) => r.id !== replyId),
    }));
  };

  /**
   * Handler saat hashtag diklik pada komentar.
   * Mengisi kolom filter dengan hashtag tersebut.
   * @param {string} hashtag - Hashtag yang diklik
   */
  const handleHashtagClick = (hashtag) => {
    setFilterKeyword(hashtag);
  };

  /**
   * Filter komentar berdasarkan kata kunci.
   * @type {Array}
   */
  const filteredReplies = filterKeyword.trim()
    ? (thread?.replies || []).filter((r) =>
        r.content?.toLowerCase().includes(filterKeyword.toLowerCase())
      )
    : thread?.replies || [];

  // Tampilan loading
  if (loading) return (
    <div className="min-h-screen pt-14 flex items-center justify-center bg-gray-100">
      <div className="w-6 h-6 border-2 border-gray-200 border-t-gray-700 rounded-full animate-spin" />
    </div>
  );

  // Tampilan jika thread tidak ditemukan
  if (!thread) return (
    <div className="min-h-screen pt-14 flex flex-col items-center justify-center bg-gray-100 gap-3">
      <p className="text-gray-500 text-sm">Thread tidak ditemukan.</p>
      <button onClick={() => navigate("/dashboard")} className="text-sm font-medium text-gray-900 hover:underline">
        Kembali ke Beranda
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 pt-14">
      <div className="max-w-xl mx-auto">
        <div className="bg-white border-x border-gray-200 min-h-screen">

          {/* Header navigasi */}
          <div className="sticky top-14 z-40 bg-white/90 backdrop-blur-sm border-b border-gray-200 px-4 h-12 flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="text-sm font-semibold text-gray-900">Thread</span>
          </div>

          {/* Thread utama */}
          <PostCard thread={thread} isDetail={true} onHashtagClick={handleHashtagClick} />

          {/* Form kirim komentar */}
          <div className="border-t border-gray-100">
            <InputForm onPost={handleReply} placeholder="Tulis komentar..." />
          </div>

          {/* Bagian komentar/balasan */}
          <div className="border-t border-gray-100">
            {/* Header + filter komentar */}
            <div className="px-4 py-3 border-b border-gray-100 space-y-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Komentar ({thread.replies?.length || 0})
              </p>

              {/* Kolom filter komentar */}
              {thread.replies && thread.replies.length > 0 && (
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Filter komentar atau #hashtag..."
                    value={filterKeyword}
                    onChange={(e) => setFilterKeyword(e.target.value)}
                    className="w-full bg-gray-100 rounded-xl pl-8 pr-8 py-1.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white border border-transparent focus:border-gray-200 transition-all"
                  />
                  {filterKeyword && (
                    <button
                      onClick={() => setFilterKeyword("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Daftar komentar */}
            {filteredReplies.length > 0 ? (
              filteredReplies.map((reply) => (
                <PostCard
                  key={reply.id}
                  thread={reply}
                  onDelete={handleDeleteReply}
                  onHashtagClick={handleHashtagClick}
                />
              ))
            ) : (
              <div className="py-12 text-center">
                <p className="text-sm text-gray-400">
                  {filterKeyword ? `Tidak ada komentar dengan kata kunci "${filterKeyword}"` : "Belum ada komentar."}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetailPage;
