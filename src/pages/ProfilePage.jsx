import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Camera } from "lucide-react";
import api from "../utils/api";
import PostCard from "../components/PostCard";

const ProfilePage = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ bio: "", avatar: null });
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("user"));
  const isOwnProfile = !id || id === currentUser?.id;
  const targetId = id || currentUser?.id;

  const fetchProfile = async () => {
    if (!targetId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await api.get(`/api/users/${targetId}`);
      const data = res.data.data;
      setProfile(data);
      setThreads(data.threads || []);
      setEditData({ bio: data.bio || "", avatar: null });
      setIsFollowing(data.followers?.some(f => f.followerId === currentUser?.id) || false);
    } catch (err) {
      console.error("Failed to fetch profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [id, targetId]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("bio", editData.bio);
      if (editData.avatar) formData.append("avatar", editData.avatar);
      await api.patch("/api/users/update", formData);
      setIsEditing(false);
      fetchProfile();
    } catch (err) {
      console.error("Update profile failed:", err);
      alert("Gagal memperbarui profil.");
    }
  };

  const handleFollow = async () => {
    if (followLoading) return;
    setFollowLoading(true);
    const prev = isFollowing;
    setIsFollowing(!isFollowing);
    try {
      await api.post(`/api/users/follow/${targetId}`);
      fetchProfile();
    } catch {
      setIsFollowing(prev);
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen pt-14 flex items-center justify-center bg-gray-100">
      <div className="w-6 h-6 border-2 border-gray-200 border-t-gray-700 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 pt-14">
      <div className="max-w-xl mx-auto">
        <div className="bg-white border-x border-gray-200 min-h-screen">

          {/* Profile Header */}
          <div className="px-4 pt-6 pb-4 border-b border-gray-100">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-xl font-semibold text-gray-900">{profile?.username}</h1>
                <p className="text-sm text-gray-400">@{profile?.username}</p>
              </div>

              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-gray-200 border border-gray-200 overflow-hidden flex items-center justify-center text-xl font-bold text-gray-600">
                  {profile?.avatar ? (
                    <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    profile?.username?.charAt(0).toUpperCase()
                  )}
                </div>
                {isOwnProfile && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="absolute -bottom-1 -right-1 w-6 h-6 bg-black text-white rounded-full flex items-center justify-center shadow-sm hover:opacity-80 transition-opacity"
                  >
                    <Camera size={12} />
                  </button>
                )}
              </div>
            </div>

            {profile?.bio && (
              <p className="text-sm text-gray-700 leading-relaxed mb-3">{profile.bio}</p>
            )}

            <div className="flex items-center gap-4 text-sm mb-4">
              <span className="text-gray-500">
                <span className="font-semibold text-gray-900">{profile?._count?.followers || 0}</span> pengikut
              </span>
              <span className="text-gray-500">
                <span className="font-semibold text-gray-900">{profile?._count?.following || 0}</span> mengikuti
              </span>
            </div>

            {isOwnProfile && !isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="w-full py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Edit profil
              </button>
            ) : !isOwnProfile && (
              <button
                onClick={handleFollow}
                disabled={followLoading}
                className={`w-full py-2 rounded-xl text-sm font-medium transition-all ${
                  isFollowing
                    ? "border border-gray-200 text-gray-700 hover:bg-gray-50"
                    : "bg-black text-white hover:opacity-80"
                }`}
              >
                {isFollowing ? "Mengikuti" : "Ikuti"}
              </button>
            )}
          </div>

          {/* Edit Form */}
          {isEditing && (
            <div className="px-4 py-5 border-b border-gray-100 bg-gray-50">
              <form onSubmit={handleUpdateProfile} className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Edit Profil</h3>
                <div>
                  <label className="block text-xs text-gray-500 font-medium mb-1">Bio</label>
                  <textarea
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-400 transition-all resize-none"
                    value={editData.bio}
                    onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                    placeholder="Ceritakan tentang diri Anda..."
                    rows={3}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 font-medium mb-1">Foto Profil</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setEditData({ ...editData, avatar: e.target.files[0] })}
                    className="w-full text-sm text-gray-500 file:bg-gray-100 file:border-none file:text-gray-700 file:text-xs file:font-medium file:px-3 file:py-1.5 file:rounded-lg file:mr-3 file:cursor-pointer"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-black text-white text-sm font-medium rounded-xl hover:opacity-80 active:scale-95 transition-all"
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-2 border border-gray-200 text-sm font-medium text-gray-700 rounded-xl hover:bg-gray-100 transition-all"
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Threads */}
          <div>
            <div className="px-4 py-3 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900">Threads</h2>
            </div>
            {threads.length > 0 ? (
              threads.map((thread) => (
                <PostCard key={thread.id} thread={thread} />
              ))
            ) : (
              <div className="py-16 text-center">
                <p className="text-sm text-gray-400">Belum ada postingan.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;