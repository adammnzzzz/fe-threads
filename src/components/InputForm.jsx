import { useState, useRef } from "react";
import { ImageIcon, Paperclip, X, Hash } from "lucide-react";

/** Batas maksimum karakter untuk konten postingan/komentar */
const MAX_CHARS = 250;

/**
 * Komponen InputForm
 * Digunakan untuk membuat postingan baru atau komentar dengan support
 * teks (max 250 karakter), hashtag, gambar, dan file attachment.
 *
 * @param {Function} onPost     - Callback yang dipanggil saat form disubmit. Menerima FormData.
 * @param {string}   placeholder - Teks placeholder pada textarea.
 * @param {Object}   user        - Data user yang sedang login (opsional, fallback ke localStorage).
 */
const InputForm = ({ onPost, placeholder = "Ada apa hari ini?", user }) => {
  // State konten teks postingan
  const [content, setContent] = useState("");
  // State array file gambar yang dipilih
  const [images, setImages] = useState([]);
  // State URL preview untuk gambar yang dipilih
  const [imagePreviews, setImagePreviews] = useState([]);
  // State array file non-gambar (dokumen, dll)
  const [attachments, setAttachments] = useState([]);
  // State loading saat mengirim postingan
  const [loading, setLoading] = useState(false);

  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);

  /** Mengambil data user dari props atau localStorage sebagai fallback */
  const currentUser = user || JSON.parse(localStorage.getItem("user"));

  /** Jumlah karakter yang tersisa dari batas 250 */
  const charsLeft = MAX_CHARS - content.length;

  /**
   * Menentukan warna counter karakter berdasarkan sisa karakter.
   * @returns {string} Kelas warna Tailwind
   */
  const getCounterColor = () => {
    if (charsLeft < 0) return "text-red-500 font-semibold";
    if (charsLeft <= 20) return "text-amber-500";
    return "text-gray-300";
  };

  /**
   * Handler untuk input gambar.
   * Menambahkan file gambar ke state dan membuat URL preview.
   * @param {Event} e - Event dari input file
   */
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages((prev) => [...prev, ...files]);
    const previews = files.map((f) => URL.createObjectURL(f));
    setImagePreviews((prev) => [...prev, ...previews]);
    // Reset input agar file yang sama bisa dipilih lagi
    e.target.value = "";
  };

  /**
   * Handler untuk input file attachment (non-gambar).
   * @param {Event} e - Event dari input file
   */
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setAttachments((prev) => [...prev, ...files]);
    e.target.value = "";
  };

  /**
   * Menghapus gambar berdasarkan index dari daftar gambar yang dipilih.
   * @param {number} index - Index gambar yang akan dihapus
   */
  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  /**
   * Menghapus attachment berdasarkan index dari daftar file yang dipilih.
   * @param {number} index - Index file yang akan dihapus
   */
  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  /**
   * Menyisipkan tanda '#' pada posisi kursor di textarea untuk memudahkan
   * penulisan hashtag.
   */
  const insertHashtag = () => {
    const textarea = document.getElementById("post-textarea");
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newContent = content.substring(0, start) + "#" + content.substring(end);
    if (newContent.length <= MAX_CHARS) {
      setContent(newContent);
      // Set kursor setelah "#"
      setTimeout(() => {
        textarea.setSelectionRange(start + 1, start + 1);
        textarea.focus();
      }, 0);
    }
  };

  /**
   * Handler submit form.
   * Mengemas konten, gambar, dan file ke dalam FormData lalu memanggil callback onPost.
   * @param {Event} e - Event submit form
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const hasContent = content.trim().length > 0;
    const hasMedia = images.length > 0 || attachments.length > 0;
    if (!hasContent && !hasMedia) return;
    if (charsLeft < 0) return; // Melebihi batas karakter

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("content", content);
      images.forEach((img) => formData.append("images", img));
      attachments.forEach((file) => formData.append("files", file));

      await onPost(formData);

      // Reset semua state setelah berhasil
      setContent("");
      setImages([]);
      setImagePreviews([]);
      setAttachments([]);
    } catch (err) {
      console.error("Failed to post:", err);
      alert("Gagal mengirim postingan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border-b border-gray-100 px-4 py-4">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3">
          {/* Avatar pengguna */}
          <div className="w-9 h-9 rounded-full bg-gray-200 border border-gray-200 flex-shrink-0 flex items-center justify-center text-sm font-semibold text-gray-600 overflow-hidden">
            {currentUser?.avatar ? (
              <img src={currentUser.avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              currentUser?.username?.charAt(0).toUpperCase() || "?"
            )}
          </div>

          <div className="flex-1">
            {/* Textarea utama */}
            <textarea
              id="post-textarea"
              className="w-full bg-transparent text-gray-900 text-[15px] placeholder-gray-400 outline-none resize-none min-h-[44px] leading-relaxed"
              placeholder={placeholder}
              value={content}
              onChange={(e) => {
                // Izinkan mengetik tapi tandai dengan warna merah jika melebihi batas
                setContent(e.target.value);
              }}
              rows={2}
            />

            {/* Preview gambar yang dipilih */}
            {imagePreviews.length > 0 && (
              <div className={`grid gap-1.5 mt-2 ${imagePreviews.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                {imagePreviews.map((preview, idx) => (
                  <div key={idx} className="relative group rounded-xl overflow-hidden border border-gray-200">
                    <img src={preview} alt="Preview" className="w-full h-44 object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Preview file attachment yang dipilih */}
            {attachments.length > 0 && (
              <div className="mt-2 space-y-1">
                {attachments.map((file, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                    <Paperclip size={14} className="text-gray-400 flex-shrink-0" />
                    <span className="text-xs text-gray-600 truncate flex-1">{file.name}</span>
                    <span className="text-xs text-gray-400 flex-shrink-0">
                      {(file.size / 1024).toFixed(0)} KB
                    </span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(idx)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Toolbar bawah: tombol aksi + counter + submit */}
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-0.5">
                {/* Input file gambar (tersembunyi) */}
                <input
                  type="file"
                  multiple
                  hidden
                  ref={imageInputRef}
                  onChange={handleImageChange}
                  accept="image/*"
                />
                {/* Input file attachment (tersembunyi) */}
                <input
                  type="file"
                  multiple
                  hidden
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx,.zip"
                />

                {/* Tombol tambah gambar */}
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all"
                  title="Tambah Foto"
                >
                  <ImageIcon size={18} />
                </button>

                {/* Tombol tambah file */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all"
                  title="Lampirkan File"
                >
                  <Paperclip size={18} />
                </button>

                {/* Tombol insert hashtag */}
                <button
                  type="button"
                  onClick={insertHashtag}
                  className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all"
                  title="Tambah Hashtag"
                >
                  <Hash size={18} />
                </button>
              </div>

              <div className="flex items-center gap-3">
                {/* Counter karakter */}
                <span className={`text-xs tabular-nums ${getCounterColor()}`}>
                  {charsLeft}
                </span>

                {/* Tombol submit */}
                <button
                  type="submit"
                  disabled={loading || (!content.trim() && images.length === 0 && attachments.length === 0) || charsLeft < 0}
                  className="px-4 py-1.5 bg-black text-white text-sm font-medium rounded-full disabled:opacity-30 hover:opacity-80 active:scale-95 transition-all"
                >
                  {loading ? "Posting..." : "Post"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default InputForm;
