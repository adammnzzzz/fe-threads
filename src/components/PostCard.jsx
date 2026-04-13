import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Heart, MessageCircle, Bookmark, Share2, Trash2, Pencil, Check, X, Paperclip } from "lucide-react";
import api from "../utils/api";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale/id";

/** Batas maksimum karakter untuk edit konten */
const MAX_CHARS = 250;

/**
 * Menampilkan teks dengan hashtag yang ditandai (diwarnai biru/clickable).
 *
 * @param {string}   text            - Teks konten postingan
 * @param {Function} onHashtagClick  - Callback saat hashtag diklik, menerima string hashtag
 * @returns {Array} Array elemen React dengan hashtag yang di-render sebagai <span> berwarna
 */
const renderTextWithHashtags = (text, onHashtagClick) => {
  if (!text) return null;

  // Pisahkan teks berdasarkan pola hashtag (#kata)
  const parts = text.split(/(#[\w\u00C0-\u024F]+)/g);

  return parts.map((part, index) => {
    if (part.startsWith("#")) {
      return (
        <span
          key={index}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (onHashtagClick) onHashtagClick(part);
          }}
          className="text-blue-500 font-medium cursor-pointer hover:underline"
        >
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
};

/**
 * Komponen PostCard
 * Menampilkan satu postingan/thread beserta aksi-aksi yang tersedia:
 * - Like / Unlike
 * - Bookmark / Unbookmark
 * - Edit (jika pemilik)
 * - Hapus (jika pemilik)
 * - Klik hashtag untuk filter
 *
 * @param {Object}   thread          - Data thread dari API
 * @param {Function} onDelete        - Callback saat thread berhasil dihapus
 * @param {Function} onHashtagClick  - Callback saat hashtag diklik
 * @param {boolean}  isDetail        - Apakah komponen dirender sebagai halaman detail
 */
const PostCard = ({ thread, onDelete, onHashtagClick, isDetail = false }) => {
  const navigate = useNavigate();

  // State untuk proses like (mencegah double-click)
  const [isLiking, setIsLiking] = useState(false);
  // State untuk proses bookmark (mencegah double-click)
  const [isBookmarking, setIsBookmarking] = useState(false);
  // State mode edit aktif/tidak
  const [isEditing, setIsEditing] = useState(false);
  // State konten saat mode edit
  const [editContent, setEditContent] = useState(thread.content || "");
  // State loading saat menyimpan edit
  const [editLoading, setEditLoading] = useState(false);

  /** Ambil data user yang sedang login dari localStorage */
  const currentUser = JSON.parse(localStorage.getItem("user"));

  /** Cek apakah user saat ini adalah pemilik thread */
  const isOwner = currentUser?.id === thread.userId;

  // State like dengan nilai awal dari data thread
  const [isLiked, setIsLiked] = useState(
    thread.likes?.some((l) => l.userId === currentUser?.id) || false
  );
  // State bookmark dengan nilai awal dari data thread
  const [isBookmarked, setIsBookmarked] = useState(
    thread.bookmarks?.some((b) => b.userId === currentUser?.id) || false
  );
  // State jumlah like dengan nilai awal dari data thread
  const [likesCount, setLikesCount] = useState(
    thread._count?.likes || thread.likes?.length || 0
  );
  // State konten thread (bisa berubah setelah edit)
  const [displayContent, setDisplayContent] = useState(thread.content || "");

  /**
   * Menangani aksi like/unlike thread.
   * Menggunakan optimistic update: UI diperbarui dulu, rollback jika API gagal.
   * @param {Event} e - Event klik
   */
  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isLiking) return;

    setIsLiking(true);
    // Simpan nilai sebelumnya untuk rollback
    const prev = { liked: isLiked, count: likesCount };
    setIsLiked(!isLiked);
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);

    try {
      await api.post(`/api/threads/${thread.id}/like`);
    } catch {
      // Rollback jika API gagal
      setIsLiked(prev.liked);
      setLikesCount(prev.count);
    } finally {
      setIsLiking(false);
    }
  };

  /**
   * Menangani aksi bookmark/unbookmark thread.
   * Menggunakan optimistic update.
   * @param {Event} e - Event klik
   */
  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isBookmarking) return;

    setIsBookmarking(true);
    const prevBookmarked = isBookmarked;
    setIsBookmarked(!isBookmarked);

    try {
      await api.post(`/api/threads/${thread.id}/bookmark`);
    } catch {
      setIsBookmarked(prevBookmarked);
    } finally {
      setIsBookmarking(false);
    }
  };

  /**
   * Menangani penghapusan thread setelah konfirmasi pengguna.
   * @param {Event} e - Event klik
   */
  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm("Hapus thread ini? Tindakan ini tidak bisa dibatalkan.")) return;

    try {
      await api.delete(`/api/threads/${thread.id}`);
      if (onDelete) onDelete(thread.id);
    } catch {
      alert("Gagal menghapus thread.");
    }
  };

  /**
   * Menyimpan perubahan konten thread setelah diedit.
   * @param {Event} e - Event submit atau klik tombol simpan
   */
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!editContent.trim() || editContent.length > MAX_CHARS) return;

    setEditLoading(true);
    try {
      await api.patch(`/api/threads/${thread.id}`, { content: editContent });
      setDisplayContent(editContent);
      setIsEditing(false);
    } catch {
      alert("Gagal mengupdate thread.");
    } finally {
      setEditLoading(false);
    }
  };

  /**
   * Membatalkan mode edit dan mengembalikan konten ke nilai asli.
   * @param {Event} e - Event klik
   */
  const handleCancelEdit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setEditContent(displayContent);
    setIsEditing(false);
  };

  /** Format waktu relatif (e.g. "2 menit yang lalu") */
  const timeAgo = thread.createdAt
    ? formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true, locale: id })
    : "";

  /** Sisa karakter saat mode edit */
  const editCharsLeft = MAX_CHARS - editContent.length;

  return (
    <div
      onClick={() => !isDetail && !isEditing && navigate(`/thread/${thread.id}`)}
      className={`group bg-white border-b border-gray-100 px-4 py-4 transition-colors ${
        !isDetail && !isEditing ? "hover:bg-gray-50 cursor-pointer" : ""
      }`}
    >
      <div className="flex gap-3">
        {/* Kolom kiri: avatar + garis vertikal */}
        <div className="flex flex-col items-center gap-1">
          <Link
            to={`/profile/${thread.userId}`}
            onClick={(e) => e.stopPropagation()}
            className="w-9 h-9 rounded-full bg-gray-200 border border-gray-200 overflow-hidden flex-shrink-0 flex items-center justify-center text-sm font-semibold text-gray-600"
          >
            {thread.user?.avatar ? (
              <img src={thread.user.avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              thread.user?.username?.charAt(0).toUpperCase()
            )}
          </Link>
          {/* Garis vertikal penghubung antar thread */}
          {!isDetail && <div className="w-px flex-1 bg-gray-100 min-h-[16px]" />}
        </div>

        {/* Kolom kanan: konten thread */}
        <div className="flex-1 min-w-0 pb-1">
          {/* Header: username, waktu, tombol aksi */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <Link
                to={`/profile/${thread.userId}`}
                onClick={(e) => e.stopPropagation()}
                className="text-sm font-semibold text-gray-900 hover:underline truncate"
              >
                {thread.user?.username}
              </Link>
              <span className="text-xs text-gray-400 flex-shrink-0">{timeAgo}</span>
            </div>

            {/* Tombol Edit & Hapus (hanya untuk pemilik) */}
            {isOwner && !isEditing && (
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                <button
                  onClick={(e) => { e.stopPropagation(); setIsEditing(true); }}
                  className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                  title="Edit"
                >
                  <Pencil size={13} />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  title="Hapus"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          </div>

          {/* Konten thread: mode edit atau tampilan biasa */}
          {isEditing ? (
            <div onClick={(e) => e.stopPropagation()} className="space-y-2">
              <textarea
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-[15px] text-gray-900 outline-none resize-none focus:border-gray-400 transition-all"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={3}
                autoFocus
              />
              <div className="flex items-center justify-between">
                <span className={`text-xs tabular-nums ${editCharsLeft < 0 ? "text-red-500" : editCharsLeft <= 20 ? "text-amber-500" : "text-gray-400"}`}>
                  {editCharsLeft} karakter tersisa
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={handleCancelEdit}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-full hover:bg-gray-100 transition-all"
                  >
                    <X size={12} /> Batal
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    disabled={editLoading || !editContent.trim() || editCharsLeft < 0}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs text-white bg-black rounded-full hover:opacity-80 disabled:opacity-40 transition-all"
                  >
                    {editLoading ? "Menyimpan..." : <><Check size={12} /> Simpan</>}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-[15px] text-gray-800 leading-relaxed whitespace-pre-wrap mb-2">
              {renderTextWithHashtags(displayContent, onHashtagClick)}
            </p>
          )}

          {/* Preview gambar dari thread */}
          {!isEditing && thread.images && thread.images.length > 0 && (
            <div className={`grid gap-1.5 mb-2 ${thread.images.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
              {thread.images.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt="attachment"
                  className="rounded-xl border border-gray-100 w-full object-cover max-h-72"
                />
              ))}
            </div>
          )}

          {/* Preview file attachment dari thread */}
          {!isEditing && thread.files && thread.files.length > 0 && (
            <div className="space-y-1 mb-2">
              {thread.files.map((file, idx) => (
                <a
                  key={idx}
                  href={file.url || "#"}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 hover:bg-gray-100 transition-colors"
                >
                  <Paperclip size={14} className="text-gray-400" />
                  <span className="text-xs text-gray-600 truncate">{file.name || "File Terlampir"}</span>
                </a>
              ))}
            </div>
          )}

          {/* Baris aksi: like, komentar, bookmark, share */}
          {!isEditing && (
            <div className="flex items-center gap-0.5 -ml-1.5">
              {/* Tombol Like */}
              <button
                onClick={handleLike}
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl transition-all text-sm ${
                  isLiked ? "text-red-500" : "text-gray-400 hover:text-red-400 hover:bg-red-50"
                }`}
              >
                <Heart size={17} fill={isLiked ? "currentColor" : "none"} strokeWidth={2} />
                {likesCount > 0 && <span className="text-xs font-medium">{likesCount}</span>}
              </button>

              {/* Tombol Komentar */}
              <button
                onClick={(e) => { e.stopPropagation(); navigate(`/thread/${thread.id}`); }}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl transition-all text-gray-400 hover:text-gray-600 hover:bg-gray-100 text-sm"
              >
                <MessageCircle size={17} />
                {thread._count?.replies > 0 && (
                  <span className="text-xs font-medium">{thread._count.replies}</span>
                )}
              </button>

              {/* Tombol Bookmark */}
              <button
                onClick={handleBookmark}
                className={`px-2 py-1.5 rounded-xl transition-all ${
                  isBookmarked ? "text-amber-500" : "text-gray-400 hover:text-amber-400 hover:bg-amber-50"
                }`}
              >
                <Bookmark size={17} fill={isBookmarked ? "currentColor" : "none"} />
              </button>

              {/* Tombol Share */}
              <button
                onClick={(e) => e.stopPropagation()}
                className="px-2 py-1.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
              >
                <Share2 size={17} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostCard;
