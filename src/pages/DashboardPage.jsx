import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";
import api from "../utils/api";
import InputForm from "../components/InputForm";
import PostCard from "../components/PostCard";

/**
 * Komponen DashboardPage (Halaman Utama / Timeline)
 *
 * Menampilkan feed postingan dengan fitur:
 * - Switching antara tab "Semua" dan "Mengikuti"
 * - Filter postingan berdasarkan kata kunci atau hashtag
 * - Membuat postingan baru melalui InputForm
 * - Menghapus postingan secara optimistic
 *
 * @param {Object} user - Data user yang sedang login
 */
const DashboardPage = ({ user }) => {
  // State daftar thread yang ditampilkan
  const [threads, setThreads] = useState([]);
  // State loading saat mengambil data thread
  const [loading, setLoading] = useState(true);
  // State jenis feed: "all" atau "following"
  const [feedType, setFeedType] = useState("all");
  // State kata kunci filter hashtag/teks
  const [filterKeyword, setFilterKeyword] = useState("");

  /**
   * Mengambil daftar thread dari API berdasarkan feedType.
   * Dijalankan ulang setiap kali feedType berubah.
   */
  const fetchThreads = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/threads", { params: { filter: feedType } });
      const data = res.data?.data || res.data || [];
      // Urutkan dari yang terbaru (descending by createdAt)
      const sorted = Array.isArray(data)
        ? [...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        : [];
      setThreads(sorted);
    } catch (err) {
      console.error("Failed to fetch threads:", err);
      setThreads([]);
    } finally {
      setLoading(false);
    }
  };

  // Jalankan fetchThreads setiap kali feedType berubah
  useEffect(() => {
    fetchThreads();
  }, [feedType]);

  /**
   * Menangani pengiriman postingan baru.
   * Setelah berhasil, refresh feed.
   * @param {FormData} formData - Data postingan (konten, gambar, file)
   */
  const handlePost = async (formData) => {
    try {
      await api.post("/api/threads", formData);
      fetchThreads();
    } catch (err) {
      console.error("Post failed:", err);
      alert("Gagal mengirim postingan.");
    }
  };

  /**
   * Menghapus thread dari state lokal berdasarkan ID.
   * Dipanggil setelah API delete berhasil dari PostCard.
   * @param {string} id - ID thread yang dihapus
   */
  const handleDelete = (id) => {
    setThreads((prev) => prev.filter((t) => t.id !== id));
  };

  /**
   * Handler saat hashtag diklik pada PostCard.
   * Mengisi otomatis kolom filter dengan hashtag yang diklik.
   * @param {string} hashtag - Hashtag yang diklik (e.g. "#react")
   */
  const handleHashtagClick = (hashtag) => {
    setFilterKeyword(hashtag);
  };

  /**
   * Filter thread berdasarkan kata kunci.
   * Mencari pada konten thread (termasuk hashtag di dalamnya).
   */
  const filteredThreads = filterKeyword.trim()
    ? threads.filter((t) =>
        t.content?.toLowerCase().includes(filterKeyword.toLowerCase())
      )
    : threads;

  return (
    <div className="min-h-screen bg-gray-100 pt-14">
      <div className="max-w-xl mx-auto">

        {/* Tab filter feed */}
        <div className="sticky top-14 z-40 bg-white/90 backdrop-blur-sm border-b border-gray-200">
          <div className="flex">
            {["all", "following"].map((type) => (
              <button
                key={type}
                onClick={() => setFeedType(type)}
                className={`flex-1 py-3.5 text-sm font-medium transition-all border-b-2 ${
                  feedType === type
                    ? "text-gray-900 border-gray-900"
                    : "text-gray-400 border-transparent hover:text-gray-700"
                }`}
              >
                {type === "all" ? "Semua" : "Mengikuti"}
              </button>
            ))}
          </div>

          {/* Kolom pencarian/filter hashtag */}
          <div className="px-4 pb-3 pt-2">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Cari postingan atau #hashtag..."
                value={filterKeyword}
                onChange={(e) => setFilterKeyword(e.target.value)}
                className="w-full bg-gray-100 border border-transparent rounded-xl pl-9 pr-9 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:border-gray-200 transition-all"
              />
              {/* Tombol hapus filter */}
              {filterKeyword && (
                <button
                  onClick={() => setFilterKeyword("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Container feed utama */}
        <div className="bg-white border-x border-gray-200 min-h-screen">
          {/* Form input postingan baru */}
          <InputForm onPost={handlePost} user={user} />

          {/* Indikator filter aktif */}
          {filterKeyword && (
            <div className="px-4 py-2.5 bg-blue-50 border-b border-blue-100 flex items-center justify-between">
              <span className="text-xs text-blue-600">
                Menampilkan hasil untuk: <strong>{filterKeyword}</strong>
              </span>
              <button
                onClick={() => setFilterKeyword("")}
                className="text-xs text-blue-500 hover:underline"
              >
                Hapus filter
              </button>
            </div>
          )}

          {/* Daftar thread */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-6 h-6 border-2 border-gray-200 border-t-gray-700 rounded-full animate-spin" />
              <p className="text-sm text-gray-400">Memuat feed...</p>
            </div>
          ) : filteredThreads.length > 0 ? (
            filteredThreads.map((thread) => (
              <PostCard
                key={thread.id}
                thread={thread}
                onDelete={handleDelete}
                onHashtagClick={handleHashtagClick}
              />
            ))
          ) : (
            <div className="py-20 text-center space-y-1">
              {filterKeyword ? (
                <>
                  <p className="text-gray-800 font-medium">Tidak ada hasil</p>
                  <p className="text-sm text-gray-400">
                    Tidak ditemukan postingan dengan kata kunci <strong>"{filterKeyword}"</strong>
                  </p>
                </>
              ) : (
                <>
                  <p className="text-gray-800 font-medium">Belum ada thread</p>
                  <p className="text-sm text-gray-400">Jadilah yang pertama memulai percakapan.</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;