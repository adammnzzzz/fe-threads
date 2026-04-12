import { useState, useEffect } from "react";
import api from "../utils/api";
import { getDummyThreads, saveDummyThreads } from "../utils/helpers";
import PostCard from "../components/PostCard";
import "./ProfilePage.css";

/**
 * Halaman Profil
 * Memungkinkan user mengganti avatar, mengatur bio, dan melihat jejak postingan miliknya sendiri.
 */
const ProfilePage = ({ user, setUser }) => {
  const [profileData, setProfileData] = useState({ bio: user.bio || "" });
  const [avatarObj, setAvatarObj] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [myThreads, setMyThreads] = useState([]);

  useEffect(() => {
    // Ambil postingan yg dimiliki user (fallback = filter list dari helper dummy)
    // Seharusnya API `GET /api/threads?filter=my` (tapi ndak ada di docs secara eksplisit, kita filter mandiri di FE)
    const loadMyThreads = async () => {
      try {
        const res = await api.get("/api/threads");
        const list = Array.isArray(res.data?.data) ? res.data.data : (res.data || []);
        setMyThreads(list.filter(t => t.user?.id === user.id || t.user?.username === user.username));
      } catch {
        const list = getDummyThreads();
        setMyThreads(list.filter(t => t.user?.id === user.id || t.user?.username === user.username));
      }
    };
    loadMyThreads();
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const payload = new FormData();
      payload.append("bio", profileData.bio);
      if (avatarObj) {
        payload.append("avatar", avatarObj);
      }

      await api.patch("/api/users/update", payload);
      
      // refetch user info
      const userRes = await api.get("/api/users/me");
      localStorage.setItem("user", JSON.stringify(userRes.data));
      setUser(userRes.data);
      
      setIsEditingProfile(false);
      alert("Profil berhasil diperbarui!");
    } catch (err) {
      console.warn("Fallback dummy update profile");
      
      const newAvatarUrl = avatarObj ? URL.createObjectURL(avatarObj) : user.avatar;
      const updatedUser = { ...user, bio: profileData.bio, avatar: newAvatarUrl };
      
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      setIsEditingProfile(false);
      alert("Profil (Dummy) diperbarui!");
    }
  };

  const handleDeletePost = async (id) => {
    try {
      await api.delete(`/api/threads/${id}`);
      setMyThreads(myThreads.filter(t => t.id !== id));
    } catch (err) {
      const current = getDummyThreads().filter(t => t.id !== id);
      saveDummyThreads(current);
      setMyThreads(myThreads.filter(t => t.id !== id));
    }
  };

  const handleEditPost = async (id, newContent) => {
    try {
      await api.patch(`/api/threads/${id}`, { content: newContent });
      const current = myThreads.map(t => t.id === id ? { ...t, content: newContent } : t);
      setMyThreads(current);
    } catch (err) {
      const allThreads = getDummyThreads().map(t => t.id === id ? { ...t, content: newContent } : t);
      saveDummyThreads(allThreads);
      setMyThreads(myThreads.map(t => t.id === id ? { ...t, content: newContent } : t));
    }
  };

  const sortedMyThreads = [...myThreads].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="profile-wrapper">
      <div className="profile-header card glass">
        <div className="profile-info-section">
          {user.avatar ? (
            <img src={user.avatar} className="profile-big-avatar" alt="User Avatar" />
          ) : (
            <div className="profile-big-avatar text-avatar-big">
              {user.username?.charAt(0).toUpperCase()}
            </div>
          )}
          
          <div className="profile-details">
            <h2>@{user.username}</h2>
            <p className="profile-bio">{user.bio || "Belum ada bio."}</p>
          </div>
        </div>

        <div className="profile-actions-inline">
            <button className="btn-primary" onClick={() => setIsEditingProfile(!isEditingProfile)}>
            {isEditingProfile ? "Batal Edit" : "Edit Profil"}
            </button>
        </div>
      </div>

      {isEditingProfile && (
        <form className="edit-profile-form card glass" onSubmit={handleUpdateProfile}>
          <h3>Edit Profil</h3>
          <label className="form-label">Bio (Tentang Anda)</label>
          <textarea 
            value={profileData.bio} 
            onChange={e => setProfileData({ ...profileData, bio: e.target.value })}
            placeholder="Tuliskan bio unikmu di sini..."
            rows={3}
          />
          
          <label className="form-label">Foto Profil (Avatar)</label>
          <input 
            type="file" 
            accept="image/*"
            onChange={e => setAvatarObj(e.target.files[0])}
          />
          
          <div style={{ marginTop: "16px" }}>
            <button type="submit" className="btn-primary">Simpan Perubahan</button>
          </div>
        </form>
      )}

      <div className="my-threads-section">
        <h3 className="section-title">Postingan Anda</h3>
        <div className="divider"></div>
        {sortedMyThreads.length === 0 ? (
          <p style={{ textAlign: "center", color: "var(--text-300)" }}>Anda belum membuat postingan.</p>
        ) : (
          sortedMyThreads.map(thread => (
            <PostCard 
              key={thread.id} 
              thread={thread} 
              currentUser={user} 
              onDelete={handleDeletePost}
              onEdit={handleEditPost}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
