import { useState } from "react";
import "./InputForm.css";

/**
 * InputForm Component
 * Formulir yang memfasilitasi pembuatan post atau komentar dengan upload file.
 * Dibatasi maksimum karakter 250 untuk teks/hashtag.
 * 
 * @param {Object} props
 * @param {string} props.placeholder - Teks placeholder form
 * @param {Function} props.onSubmit - Callback fungsi ketika tombol post ditekan, mengirim payload data
 * @param {boolean} props.isLoading - Status indikator pemuatan dari parent
 */
const InputForm = ({ placeholder, onSubmit, isLoading = false }) => {
  const [content, setContent] = useState("");
  const [images, setImages] = useState(null); // Array untuk UI file input mutiple
  const [otherFile, setOtherFile] = useState(null);

  const MAX_CHAR = 250;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim() && !images && !otherFile) return;

    onSubmit({
      content,
      images,
      otherFile
    });

    // Reset Form if needed (usually handled by parent, but we do it proactively if success logic allows)
    setContent("");
    setImages(null);
    setOtherFile(null);
  };

  return (
    <form className="input-form card glass" onSubmit={handleSubmit}>
      <div className="input-header">
        <div className="avatar-placeholder"></div>
        <textarea
          placeholder={placeholder || "Apa yang sedang kamu pikirkan?"}
          value={content}
          maxLength={MAX_CHAR}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          className="input-textarea"
        />
      </div>
      
      <div className="char-count">
        <span className={content.length >= MAX_CHAR ? "danger-text" : ""}>
          {content.length} / {MAX_CHAR}
        </span>
      </div>

      {/* Previews for selected files */}
      <div className="file-preview-area">
        {images && <span className="preview-badge">📷 {images.length} Gambar terpilih</span>}
        {otherFile && <span className="preview-badge">📄 File: {otherFile.name}</span>}
      </div>

      <div className="input-actions">
        <div className="input-uploaders">
          <label className="upload-label">
            🖼 Gambar
            <input
              type="file"
              accept="image/*"
              multiple
              style={{ display: "none" }}
              onChange={(e) => setImages(e.target.files)}
            />
          </label>
          <label className="upload-label">
            📁 File
            <input
              type="file"
              style={{ display: "none" }}
              onChange={(e) => setOtherFile(e.target.files[0])}
            />
          </label>
        </div>
        
        <button 
          type="submit" 
          className="btn-primary" 
          disabled={isLoading || (!content.trim() && !images && !otherFile)}
        >
          {isLoading ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
};

export default InputForm;
