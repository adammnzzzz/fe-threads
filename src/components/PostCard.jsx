import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { renderTextWithHashtags } from "../utils/hashtag";
import api from "../utils/api";
import "./PostCard.css";

/**
 * PostCard Component
 * Menampilkan desain dari sebuah post atau komentar.
 * Memungkinkan Edit/Hapus jika user aktif memilikinya.
 */
const PostCard = ({ thread, currentUser, onDelete, onEdit, onHashtagClick, isDetail = false }) => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(thread.content || "");
  const [showOptions, setShowOptions] = useState(false);
  
  // State Like (Realtime local toggling)
  const [isLiked, setIsLiked] = useState(thread.isLiked || false);
  const [likeCount, setLikeCount] = useState(thread._count?.likes || thread.likes || 0);

  const isOwner = currentUser && thread.user && 
    (currentUser.username === thread.user.username || currentUser.id === thread.user.id);

  const handleSaveEdit = (e) => {
    e.stopPropagation();
    if (onEdit) onEdit(thread.id, editContent);
    setIsEditing(false);
  };

  const handleToggleLike = async (e) => {
    e.stopPropagation();
    try {
      const newLikedState = !isLiked;
      setIsLiked(newLikedState);
      setLikeCount(prev => newLikedState ? prev + 1 : prev - 1);
      await api.post(`/api/threads/${thread.id}/like`);
    } catch (err) {
      console.warn("API Gagal, dummy like tersimpan sementara di UI client.");
    }
  };

  // Navigasi ke detail
  const handleCardClick = () => {
    if (!isDetail && !isEditing) {
      navigate(`/post/${thread.id}`);
    }
  };

  return (
    <div 
      className={`post-card card glass ${!isDetail ? "linkable" : ""}`} 
      onClick={handleCardClick}
    >
      <div className="post-header-container">
        <div className="post-header">
          {thread.user?.avatar ? (
            <img src={thread.user.avatar} className="post-avatar" alt="A" />
          ) : (
            <div className="post-avatar text-avatar">
              {thread.user?.username?.charAt(0).toUpperCase() || "?"}
            </div>
          )}
          <div className="post-meta">
            <span className="post-author">@{thread.user?.username}</span>
            <span className="post-time">{thread.createdAt ? new Date(thread.createdAt).toLocaleString() : "Baru saja"}</span>
          </div>
        </div>

        {isOwner && (
          <div className="post-options-wrapper">
            <button className="post-options-btn" onClick={(e) => { e.stopPropagation(); setShowOptions(!showOptions); }}>⋮</button>
            {showOptions && (
              <div className="post-options-dropdown" onClick={e => e.stopPropagation()}>
                <button onClick={() => { setIsEditing(true); setShowOptions(false); }}>Edit</button>
                <button onClick={() => { if(window.confirm('Yakin ingin hapus?')) onDelete(thread.id); setShowOptions(false); }} className="danger-text">Hapus</button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="post-content-area">
        {isEditing ? (
          <div className="edit-mode" onClick={e => e.stopPropagation()}>
            <textarea
              className="input-textarea"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onClick={e => e.stopPropagation()}
              maxLength={250}
              autoFocus
            />
            <div className="edit-actions">
              <button className="btn-primary" onClick={handleSaveEdit}>Simpan</button>
              <button className="btn-danger" onClick={(e) => { e.stopPropagation(); setIsEditing(false); }}>Batal</button>
            </div>
          </div>
        ) : (
          <p className="post-text">{renderTextWithHashtags(thread.content, onHashtagClick)}</p>
        )}

        {/* Gambar Preview */}
        {thread.images && thread.images.length > 0 && (
          <div className="post-images">
            {thread.images.map((img, idx) => (
              img ? <img key={idx} src={img} alt="attachment" className="post-image" loading="lazy" /> : null
            ))}
          </div>
        )}

        {/* File Preview */}
        {thread.files && thread.files.length > 0 && (
          <div className="post-files">
            {thread.files.map((fileObj, idx) => (
              <a href={fileObj.url || "#"} key={idx} className="post-file-link" target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}>
                📄 {fileObj.name || "Berkas Terpasang"}
              </a>
            ))}
          </div>
        )}
      </div>

      {!isDetail && (
        <div className="post-footer">
          <span className="interaction-item">
            💬 {thread._count?.replies || thread.replies?.length || 0}
          </span>
          <span className="interaction-item">
            <button 
              className={`like-btn ${isLiked ? 'liked' : ''}`} 
              onClick={handleToggleLike}
            >
              {isLiked ? "❤️" : "🤍"} {likeCount}
            </button>
          </span>
        </div>
      )}
    </div>
  );
};

export default PostCard;
